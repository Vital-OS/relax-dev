import { useState } from 'react'
import { lowenExercises } from './lowenExercises.js'

export default function LowenPractice() {
  const [position, setPosition] = useState('seated')
  return (
    <section aria-label="Bioenergetische Übungen" className="mt-4 space-y-3 text-sm leading-relaxed">
      <h3 className="font-bold">Übungen zum Ausprobieren</h3>
      <p>Beginne mit Grounding. Wenn du weitermachen möchtest, probiere danach den leisen Ton. Jede Übung steht für sich. Lies die Schritte vor dem Start und nimm dir zwischen den Übungen Zeit.</p>
      <p>Nutze einen festen Stuhl ohne Rollen oder eine stabile Arbeitsplatte auf rutschfestem Boden. Bei unsicherem Stand bleib sitzen. Lass jede Bewegung aus, die dir Beschwerden macht.</p>
      <fieldset className="flex gap-2">
        <legend className="mb-1 font-semibold">Wie möchtest du üben?</legend>
        {[['seated', 'Im Sitzen'], ['standing', 'Im Stehen']].map(([value, label]) => (
          <label key={value} className="flex flex-1 items-center justify-center gap-2 rounded-xl border py-3"
            style={{ borderColor: position === value ? 'var(--accent)' : 'var(--line)' }}>
            <input type="radio" name="lowen-position" checked={position === value} onChange={() => setPosition(value)} />
            {label}
          </label>
        ))}
      </fieldset>
      {lowenExercises.map(({ title, notice, ...steps }, i) => (
        <details key={title} open={i === 0} className="rounded-xl px-3" style={{ background: 'var(--bg2)' }}>
          <summary className="cursor-pointer py-3 font-bold">{i + 1}. {title}</summary>
          <ol className="list-decimal space-y-2 pl-5">
            {steps[position].map(step => <li key={step}>{step}</li>)}
          </ol>
          <p className="py-3" style={{ color: 'var(--muted)' }}><strong>Nachspüren</strong> · {notice}</p>
        </details>
      ))}
      <h3 className="font-bold">Zum Abschluss</h3>
      <p>Setz dich bequem hin. Schau dich um, spüre deine Unterlage und vergleiche mit dem Anfang. Was ist gleich geblieben? Was fühlt sich anders an? Nimm deinen Alltag erst wieder auf, wenn du dich sicher fühlst.</p>
      <a className="block text-xs underline" href="https://lowenfoundation.org/vibration-exercise" target="_blank" rel="noreferrer">Zum fachlichen Hintergrund · Grounding und Vibration bei der Lowen Foundation (englisch)</a>
    </section>
  )
}
