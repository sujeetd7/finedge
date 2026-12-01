import { CounterService } from './application/CounterService'
import { InMemoryCounterRepository } from './infrastructure/InMemoryCounterRepository'

export const counterService = new CounterService(
  new InMemoryCounterRepository(),
)
