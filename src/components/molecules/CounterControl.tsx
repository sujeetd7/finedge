import { ActionButton } from '../atoms/ActionButton'

type CounterControlProps = {
  count: number
  onIncrement: () => void
}

export function CounterControl({
  count,
  onIncrement,
}: CounterControlProps) {
  return (
    <ActionButton onClick={onIncrement}>Count is {count}</ActionButton>
  )
}
