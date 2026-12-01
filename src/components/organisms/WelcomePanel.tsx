import { useCounter } from '../../features/counter/presentation/useCounter'
import { CounterControl } from '../molecules/CounterControl'
import { HeroArtwork } from '../molecules/HeroArtwork'

export function WelcomePanel() {
  const { count, increment } = useCounter()

  return (
    <section id="center">
      <HeroArtwork />
      <div>
        <h1>Get started</h1>
        <p>
          Edit <code>src/App.tsx</code> and save to test <code>HMR</code>
        </p>
      </div>
      <CounterControl count={count} onIncrement={increment} />
    </section>
  )
}
