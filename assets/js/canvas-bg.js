// Canvas 神经元/星座图粒子系统（零 GC 扁平空间网格 + 分桶批处理渲染）
// 淡色极细节点缓慢漂浮 + 距离阈值内绘制细线连接 + 偶尔闪烁 + 微弱荧光感
// 性能优化：
// 1. Int32Array 扁平链表空间网格（每帧零对象/字符串分配）
// 2. 连线按平方距离分 8 桶批处理（消除 Math.sqrt，每帧 <= 8 次 stroke）
// 3. 粒子按透明度分 5 桶批处理（每帧 <= 6 次 fill）
// 4. dt 时间步长归一化 + 页面隐藏暂停 + prefers-reduced-motion

(function () {
    const canvas = document.getElementById('canvas-bg');
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true, desynchronized: true }) || canvas.getContext('2d');
    if (!ctx) return;

    const LINE_BUCKETS = 8;
    const NODE_BUCKETS = 5;
    const TWO_PI = Math.PI * 2;
    const COLORS = {
        node: '76, 76, 76',
        glow: '104, 104, 104',
        line: '68, 68, 68'
    };

    let W = 0;
    let H = 0;
    let count = 0;
    let cols = 1;
    let rows = 1;
    let cellSize = 188;
    let raf = 0;
    let resizeFrame = 0;
    let running = false;
    let lastFrame = 0;
    let cfg = getQualityProfile();

    // 粒子数据：Structure-of-Arrays (TypedArray) 提升缓存局部性、避免对象开销
    let px = new Float32Array(0);
    let py = new Float32Array(0);
    let pvx = new Float32Array(0);
    let pvy = new Float32Array(0);
    let pr = new Float32Array(0);
    let pAlpha = new Float32Array(0);
    let pFlicker = new Float32Array(0);

    // 扁平链表空间网格
    let cellHead = new Int32Array(0);
    let cellNext = new Int32Array(0);

    // 预分配连线分桶缓冲（每个桶存 [x1, y1, x2, y2, ...]）
    const lineBuckets = Array.from({ length: LINE_BUCKETS }, () => new Float32Array(256));
    const lineBucketLen = new Int32Array(LINE_BUCKETS);
    const lineStyles = new Array(LINE_BUCKETS);

    // 预分配粒子分桶缓冲（每个桶存粒子索引）
    const nodeBuckets = Array.from({ length: NODE_BUCKETS }, () => new Int32Array(160));
    const nodeBucketLen = new Int32Array(NODE_BUCKETS);
    const nodeStyles = new Array(NODE_BUCKETS);

    function getQualityProfile() {
        const dpr = window.devicePixelRatio || 1;
        const cores = navigator.hardwareConcurrency || 8;
        const width = Math.max(window.innerWidth, 1);
        const height = Math.max(window.innerHeight, 1);
        const mobile = width <= 640;
        const lowCore = cores <= 4;

        // 零 GC + 分桶批渲染大幅降载后，可安全使用更高清晰度与更顺滑的帧率
        const renderScale = mobile
            ? Math.min(dpr, 1.25)
            : Math.min(dpr, lowCore ? 1.25 : 1.5);
        const targetFps = mobile || lowCore ? 45 : 60;

        return {
            mobile,
            particleCap: mobile ? 56 : 136,
            densityBudget: mobile ? 14000 : 15500,
            maxDist: mobile ? 156 : 196,
            speed: mobile ? 11 : 13.5, // px / sec
            particleRadius: mobile ? 1.55 : 1.75,
            lineWidth: mobile ? 0.68 : 0.78,
            flickerRate: 0.16, // per-second probability
            targetInterval: 1000 / targetFps,
            renderScale: Math.max(1, renderScale),
            lineOpacityBoost: 0.52,
            minLineAlpha: 0.045
        };
    }

    function rebuildPalettes() {
        for (let b = 0; b < LINE_BUCKETS; b++) {
            const t = (b + 0.5) / LINE_BUCKETS;
            const alpha = Math.max(cfg.minLineAlpha, t * cfg.lineOpacityBoost);
            lineStyles[b] = 'rgba(' + COLORS.line + ', ' + alpha.toFixed(3) + ')';
        }
        for (let b = 0; b < NODE_BUCKETS; b++) {
            const alpha = 0.22 + ((b + 0.5) / NODE_BUCKETS) * 0.72;
            nodeStyles[b] = 'rgba(' + COLORS.node + ', ' + alpha.toFixed(3) + ')';
        }
    }

    function pushSegment(bucket, x1, y1, x2, y2) {
        let len = lineBucketLen[bucket];
        let buf = lineBuckets[bucket];
        if (len + 4 > buf.length) {
            const grown = new Float32Array(buf.length * 2);
            grown.set(buf);
            lineBuckets[bucket] = grown;
            buf = grown;
        }
        buf[len] = x1;
        buf[len + 1] = y1;
        buf[len + 2] = x2;
        buf[len + 3] = y2;
        lineBucketLen[bucket] = len + 4;
    }

    function allocateParticles(n) {
        count = n;
        px = new Float32Array(n);
        py = new Float32Array(n);
        pvx = new Float32Array(n);
        pvy = new Float32Array(n);
        pr = new Float32Array(n);
        pAlpha = new Float32Array(n);
        pFlicker = new Float32Array(n);
        cellNext = new Int32Array(n);

        for (let b = 0; b < NODE_BUCKETS; b++) {
            if (nodeBuckets[b].length < n) {
                nodeBuckets[b] = new Int32Array(n);
            }
        }

        for (let i = 0; i < n; i++) {
            px[i] = Math.random() * W;
            py[i] = Math.random() * H;
            const angle = Math.random() * TWO_PI;
            const mag = (0.35 + Math.random() * 0.65) * cfg.speed;
            pvx[i] = Math.cos(angle) * mag;
            pvy[i] = Math.sin(angle) * mag;
            pr[i] = cfg.particleRadius * (0.65 + Math.random() * 0.75);
            pAlpha[i] = 0.22 + Math.random() * 0.3;
            pFlicker[i] = 0;
        }
    }

    function resize() {
        cfg = getQualityProfile();
        cellSize = cfg.maxDist;
        W = Math.max(window.innerWidth, 1);
        H = Math.max(window.innerHeight, 1);
        cols = Math.max(1, Math.ceil(W / cellSize));
        rows = Math.max(1, Math.ceil(H / cellSize));
        if (cellHead.length !== cols * rows) {
            cellHead = new Int32Array(cols * rows);
        }

        canvas.style.width = W + 'px';
        canvas.style.height = H + 'px';
        canvas.width = Math.max(1, Math.round(W * cfg.renderScale));
        canvas.height = Math.max(1, Math.round(H * cfg.renderScale));
        ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
        rebuildPalettes();
    }

    function init() {
        resize();
        const area = W * H;
        const nextCount = Math.max(24, Math.min(cfg.particleCap, Math.floor(area / cfg.densityBudget)));
        allocateParticles(nextCount);
    }

    function update(dt) {
        const flickerDecay = dt * 1.15;
        const flickerProb = cfg.flickerRate * dt;

        for (let i = 0; i < count; i++) {
            let x = px[i] + pvx[i] * dt;
            let y = py[i] + pvy[i] * dt;

            if (x < 0) {
                x = 0;
                pvx[i] = Math.abs(pvx[i]);
            } else if (x > W) {
                x = W;
                pvx[i] = -Math.abs(pvx[i]);
            }

            if (y < 0) {
                y = 0;
                pvy[i] = Math.abs(pvy[i]);
            } else if (y > H) {
                y = H;
                pvy[i] = -Math.abs(pvy[i]);
            }

            px[i] = x;
            py[i] = y;

            let fl = pFlicker[i];
            if (fl > 0) {
                fl -= flickerDecay;
                pFlicker[i] = fl > 0 ? fl : 0;
            } else if (Math.random() < flickerProb) {
                pFlicker[i] = 0.45 + Math.random() * 0.35;
            }
        }
    }

    function buildGrid() {
        cellHead.fill(-1);
        const invCell = 1 / cellSize;
        const maxCx = cols - 1;
        const maxCy = rows - 1;

        for (let i = 0; i < count; i++) {
            let cx = (px[i] * invCell) | 0;
            let cy = (py[i] * invCell) | 0;
            if (cx < 0) cx = 0;
            else if (cx > maxCx) cx = maxCx;
            if (cy < 0) cy = 0;
            else if (cy > maxCy) cy = maxCy;

            const cell = cy * cols + cx;
            cellNext[i] = cellHead[cell];
            cellHead[cell] = i;
        }
    }

    function connectPair(i, j, invMaxDist2, maxDist2) {
        const x1 = px[i];
        const y1 = py[i];
        const x2 = px[j];
        const y2 = py[j];
        const dx = x1 - x2;
        const dy = y1 - y2;
        const dist2 = dx * dx + dy * dy;
        if (dist2 >= maxDist2) return;

        // 平方衰减映射至桶编号，完全避免 Math.sqrt
        const ratio = 1 - dist2 * invMaxDist2;
        let bucket = (ratio * LINE_BUCKETS) | 0;
        if (bucket >= LINE_BUCKETS) bucket = LINE_BUCKETS - 1;
        pushSegment(bucket, x1, y1, x2, y2);
    }

    function draw() {
        ctx.clearRect(0, 0, W, H);
        buildGrid();

        lineBucketLen.fill(0);
        const maxDist2 = cfg.maxDist * cfg.maxDist;
        const invMaxDist2 = 1 / maxDist2;

        // 半邻域扫描：(0,0), (+1,0), (-1,+1), (0,+1), (+1,+1)
        for (let cy = 0; cy < rows; cy++) {
            const rowOffset = cy * cols;
            const nextRowOffset = rowOffset + cols;
            const hasNextRow = cy + 1 < rows;

            for (let cx = 0; cx < cols; cx++) {
                const cell = rowOffset + cx;
                const headA = cellHead[cell];
                if (headA === -1) continue;

                // 同格内部配对
                for (let i = headA; i !== -1; i = cellNext[i]) {
                    for (let j = cellNext[i]; j !== -1; j = cellNext[j]) {
                        connectPair(i, j, invMaxDist2, maxDist2);
                    }
                }

                // 右邻 (+1, 0)
                if (cx + 1 < cols) {
                    const headB = cellHead[cell + 1];
                    if (headB !== -1) {
                        for (let i = headA; i !== -1; i = cellNext[i]) {
                            for (let j = headB; j !== -1; j = cellNext[j]) {
                                connectPair(i, j, invMaxDist2, maxDist2);
                            }
                        }
                    }
                }

                if (hasNextRow) {
                    // 下邻 (0, +1)
                    const headDown = cellHead[nextRowOffset + cx];
                    if (headDown !== -1) {
                        for (let i = headA; i !== -1; i = cellNext[i]) {
                            for (let j = headDown; j !== -1; j = cellNext[j]) {
                                connectPair(i, j, invMaxDist2, maxDist2);
                            }
                        }
                    }
                    // 右下 (+1, +1)
                    if (cx + 1 < cols) {
                        const headDR = cellHead[nextRowOffset + cx + 1];
                        if (headDR !== -1) {
                            for (let i = headA; i !== -1; i = cellNext[i]) {
                                for (let j = headDR; j !== -1; j = cellNext[j]) {
                                    connectPair(i, j, invMaxDist2, maxDist2);
                                }
                            }
                        }
                    }
                    // 左下 (-1, +1)
                    if (cx > 0) {
                        const headDL = cellHead[nextRowOffset + cx - 1];
                        if (headDL !== -1) {
                            for (let i = headA; i !== -1; i = cellNext[i]) {
                                for (let j = headDL; j !== -1; j = cellNext[j]) {
                                    connectPair(i, j, invMaxDist2, maxDist2);
                                }
                            }
                        }
                    }
                }
            }
        }

        // 批量绘制连线（最多 LINE_BUCKETS 次 stroke）
        ctx.lineWidth = cfg.lineWidth;
        for (let b = 0; b < LINE_BUCKETS; b++) {
            const len = lineBucketLen[b];
            if (len === 0) continue;
            const buf = lineBuckets[b];
            ctx.beginPath();
            for (let k = 0; k < len; k += 4) {
                ctx.moveTo(buf[k], buf[k + 1]);
                ctx.lineTo(buf[k + 2], buf[k + 3]);
            }
            ctx.strokeStyle = lineStyles[b];
            ctx.stroke();
        }

        // 粒子按透明度分桶
        nodeBucketLen.fill(0);
        let hasGlow = false;
        for (let i = 0; i < count; i++) {
            const alpha = pAlpha[i] + pFlicker[i];
            const norm = (alpha - 0.2) / 0.8;
            let b = (norm * NODE_BUCKETS) | 0;
            if (b < 0) b = 0;
            else if (b >= NODE_BUCKETS) b = NODE_BUCKETS - 1;
            const len = nodeBucketLen[b];
            nodeBuckets[b][len] = i;
            nodeBucketLen[b] = len + 1;
            if (pFlicker[i] > 0.08) hasGlow = true;
        }

        // 批量绘制粒子本体（最多 NODE_BUCKETS 次 fill）
        for (let b = 0; b < NODE_BUCKETS; b++) {
            const len = nodeBucketLen[b];
            if (len === 0) continue;
            const ids = nodeBuckets[b];
            ctx.beginPath();
            for (let k = 0; k < len; k++) {
                const idx = ids[k];
                const x = px[idx];
                const y = py[idx];
                const r = pr[idx];
                ctx.moveTo(x + r, y);
                ctx.arc(x, y, r, 0, TWO_PI);
            }
            ctx.fillStyle = nodeStyles[b];
            ctx.fill();
        }

        // 闪烁微弱荧光（通常仅 1-4 颗，单独轻绘）
        if (hasGlow) {
            ctx.beginPath();
            for (let i = 0; i < count; i++) {
                const fl = pFlicker[i];
                if (fl > 0.08) {
                    const x = px[i];
                    const y = py[i];
                    const r = pr[i] * (2.6 + fl * 2.2);
                    ctx.moveTo(x + r, y);
                    ctx.arc(x, y, r, 0, TWO_PI);
                }
            }
            ctx.fillStyle = 'rgba(' + COLORS.glow + ', 0.14)';
            ctx.fill();
        }
    }

    function loop(ts) {
        if (!running) return;
        raf = requestAnimationFrame(loop);
        if (lastFrame === 0) {
            lastFrame = ts;
            draw();
            return;
        }
        const elapsed = ts - lastFrame;
        if (elapsed < cfg.targetInterval) return;
        lastFrame = ts;
        // 防止切后台或卡顿后单帧跳变过大
        const dt = Math.min(elapsed, 64) * 0.001;
        update(dt);
        draw();
    }

    function start() {
        if (running) return;
        running = true;
        lastFrame = 0;
        raf = requestAnimationFrame(loop);
    }

    function stop() {
        running = false;
        cancelAnimationFrame(raf);
        raf = 0;
    }

    function scheduleResize() {
        cancelAnimationFrame(resizeFrame);
        resizeFrame = requestAnimationFrame(init);
    }

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    init();
    start();

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) stop();
        else start();
    });

    window.addEventListener('resize', scheduleResize, { passive: true });

    mq.addEventListener('change', (e) => {
        if (e.matches) {
            stop();
            ctx.clearRect(0, 0, W, H);
        } else {
            init();
            start();
        }
    });
})();
