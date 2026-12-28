# Urus makes US equity research easier to revisit

I use Urus to research US stocks and ETFs. After the close, I build a watchlist for the next session. During the trading day, I use the live view to see which of yesterday’s ideas have held up and which have broken down.

The [GitHub repository](https://github.com/cyberyimein/Urus) contains selected source files. Building and deploying the workspace described here requires additional private modules.

## Turning back the clock

Suppose a stock on last night’s watchlist rises in the morning, peaks in the afternoon and gives up its gains. Looking at the full chart after the close, the reversal can seem obvious. Which bar had actually closed when I made the call? Which data had yet to arrive?

Urus saves the data snapshot, collection times and missing inputs for each research run. I can reopen that record to see what evidence I had at the time.

## From the close to the next session

The end-of-day view shows market breadth and data coverage before listing up to five stocks to watch. For each one, I can review the evidence for including it alongside evidence that challenges the idea.

During trading, I can jump from an event to the corresponding five-minute bar. Urus evaluates events using completed bars. If an event is confirmed in the morning and invalidated in the afternoon, the record keeps both changes.

The market data collector runs independently. FastAPI serves the data and the Vue 3 interface. Scheduled collection never calls remote AI. I have to start an analysis explicitly to send it the research material I select.

## What the repository includes

The public code covers trading calendars, market data adapters, request pacing and search in the frontend. For example, the collector writes the next permitted request time to a file so that restarting the process preserves the waiting period. I keep the stock selection, intraday decision and forecasting code private.

## What I want to verify next

I use both views in my own research. Confirmation means the event met its rules at that moment. I plan to compare subsequent performance against similar stocks over the same period and track cases where missing data prevents a comparison. Urus does not place orders.
