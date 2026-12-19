export function Invocation() {
  return (
    <div className="invoc" lang="hi">
      <p className="g">॥ श्री गणेशाय नमः ॥</p>
      <div className="row">
        <span>॥ श्री यमाई प्रसन्न ॥</span>
        <span>॥ श्री व्यंकटेश प्रसन्न ॥</span>
      </div>
    </div>
  )
}

export function Zari() {
  return <div className="zari" />
}

export function Toran() {
  return (
    <div className="toran">
      {Array.from({ length: 13 }, (_, i) => (
        <i key={i} className={i % 2 ? 'm' : 'l'} />
      ))}
    </div>
  )
}
