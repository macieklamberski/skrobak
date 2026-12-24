import locales from './locales.json' with { type: 'json' }
import { executeStrategy } from './strategy.js'
import type { ScrapeResult } from './types/result.js'
import type { ScrapeConfig } from './types/scrape.js'

export const scrape = async <TCustomResponse = unknown>(
  url: string,
  config: ScrapeConfig<TCustomResponse>,
): Promise<ScrapeResult<TCustomResponse>> => {
  const strategies = config.strategies

  if (!strategies?.length) {
    throw new Error(locales.errors.noStrategiesProvided)
  }

  for (const [index, strategy] of strategies.entries()) {
    try {
      const result = await executeStrategy(url, config, strategy)

      // TODO: Remember the working strategy for the future memory functionality.

      return result
    } catch (error) {
      config.hooks?.onStrategyFailed?.({
        error,
        strategy,
        strategyIndex: index,
        totalStrategies: strategies.length,
      })

      if (index === strategies.length - 1) {
        config.hooks?.onAllStrategiesFailed?.({
          lastError: error,
          strategies,
          totalAttempts: strategies.length,
        })

        throw error
      }
    }
  }

  throw new Error(locales.errors.allStrategiesFailed)
}
