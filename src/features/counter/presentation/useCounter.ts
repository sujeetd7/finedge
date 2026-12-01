import { useState } from 'react'
import { counterService } from '../counterService'

export function useCounter() {
  const [count, setCount] = useState(() => counterService.getValue())

  function increment() {
    setCount(counterService.increment())
  }

  return { count, increment }
}
