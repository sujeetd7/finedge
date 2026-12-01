import type { CounterRepository } from '../domain/CounterRepository'
import { incrementCounter } from '../domain/incrementCounter'

export class CounterService {
  private readonly repository: CounterRepository

  constructor(repository: CounterRepository) {
    this.repository = repository
  }

  getValue(): number {
    return this.repository.getValue()
  }

  increment(): number {
    const nextValue = incrementCounter(this.repository.getValue())
    this.repository.setValue(nextValue)
    return nextValue
  }
}
