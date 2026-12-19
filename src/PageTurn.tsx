import { Component, createRef, type ReactNode } from 'react'

interface Props {
  page: string
  order: number
  cover: boolean
  children: ReactNode
}

interface Snapshot {
  page: HTMLElement
  height: number
  backwards: boolean
}

export class PageTurn extends Component<Props, object, Snapshot | null> {
  private readonly pageRef = createRef<HTMLDivElement>()
  private readonly layerRef = createRef<HTMLDivElement>()

  getSnapshotBeforeUpdate(previous: Props): Snapshot | null {
    const page = this.pageRef.current
    if (previous.page === this.props.page || !page ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null

    return {
      page: page.cloneNode(true) as HTMLDivElement,
      height: page.offsetHeight,
      backwards: this.props.order < previous.order,
    }
  }

  componentDidUpdate(previous: Props, _state: object, snapshot: Snapshot | null) {
    if (previous.page !== this.props.page) {
      const content = this.pageRef.current?.querySelector('.modern-card-content')
      if (content) content.scrollTop = 0
    }
    if (!snapshot || !this.layerRef.current || !this.pageRef.current) return

    const layer = this.layerRef.current
    layer.replaceChildren()
    const transition = document.createElement('div')
    transition.className = 'modern-turn-transition'
    const sheet = document.createElement('div')
    sheet.className = `modern-turn-sheet ${snapshot.backwards ? 'backward' : 'forward'}`
    sheet.style.height = `${snapshot.height}px`

    const front = snapshot.backwards ? this.pageRef.current.cloneNode(true) as HTMLDivElement : snapshot.page
    front.classList.add('modern-turn-face')
    if (!snapshot.backwards && front.classList.contains('modern-cover')) sheet.classList.add('modern-turn-from-cover')
    const cleanClone = (clone: HTMLElement) => {
      clone.removeAttribute('id')
      clone.querySelectorAll('[id], [name], [autofocus]').forEach((element) => {
        element.removeAttribute('id')
        element.removeAttribute('name')
        element.removeAttribute('autofocus')
      })
    }
    cleanClone(front)
    if (snapshot.backwards) {
      cleanClone(snapshot.page)
      snapshot.page.classList.add('modern-turn-underlay')
      transition.appendChild(snapshot.page)
    }
    const back = document.createElement('div')
    back.className = `modern-turn-back${front.classList.contains('modern-cover') ? ' modern-turn-cover-back' : ''}`
    sheet.append(front, back)
    const removeTransition = (event: AnimationEvent) => {
      if (event.target === sheet) transition.remove()
    }
    sheet.addEventListener('animationend', removeTransition)
    sheet.addEventListener('animationcancel', removeTransition)
    transition.appendChild(sheet)
    layer.appendChild(transition)
  }

  render() {
    return (
      <div className={`modern-book${this.props.cover ? ' modern-book-resting' : ''}`}>
        <div className={`modern-card${this.props.cover ? ' modern-cover' : ''}`} ref={this.pageRef}>
          <div className="modern-card-border" aria-hidden="true" />
          <div className="modern-card-content">{this.props.children}</div>
        </div>
        <div className="modern-turn-layer" ref={this.layerRef} aria-hidden="true" inert />
      </div>
    )
  }
}
