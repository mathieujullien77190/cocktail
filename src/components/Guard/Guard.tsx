import { Component } from 'react'
import Oops from '@/components/ui/Oops'
import type { GuardProps, GuardState } from './types'

/** Autour de chaque page : ce que personne n'a prévu s'affiche au lieu d'un écran blanc. Une classe, React n'attrape pas les plantages autrement. */
export class Guard extends Component<GuardProps, GuardState> {
  state: GuardState = { crashed: false, odd: false }

  static getDerivedStateFromError = (): Partial<GuardState> => ({ crashed: true })

  // Sans `error`, c'est un avertissement du navigateur ou un script qui n'est pas à nous.
  onOdd = (e: Event) => { if (e.type === 'unhandledrejection' || (e as ErrorEvent).error) this.setState({ odd: true }) }

  componentDidMount() {
    window.addEventListener('error', this.onOdd)
    window.addEventListener('unhandledrejection', this.onOdd)
  }

  componentWillUnmount() {
    window.removeEventListener('error', this.onOdd)
    window.removeEventListener('unhandledrejection', this.onOdd)
  }

  render() {
    if (this.state.crashed) return <Oops />
    return <>{this.props.children}{this.state.odd && <Oops onClose={() => this.setState({ odd: false })} />}</>
  }
}
