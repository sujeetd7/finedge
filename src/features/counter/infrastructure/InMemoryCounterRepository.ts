import type { CounterRepository } from '../domain/CounterRepository'

export class InMemoryCounterRepository implements CounterRepository {
  private value = 0

  getValue(): number {
    return this.value
  }

  setValue(value: number): void {
    this.value = value
  }
}
