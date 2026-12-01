export interface CounterRepository {
  getValue(): number
  setValue(value: number): void
}
