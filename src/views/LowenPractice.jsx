import { lowenExercises } from './lowenExercises.js'

export default function LowenPractice() {
  return (
    <section aria-label="Bioenergetische Übungen" className="mt-4 space-y-3 text-sm leading-relaxed">
      <h3 className="font-bold">Alexander und Leslie Lowen · Übungen 1–6</h3>
      <p>Die Nummern und englischen Titel folgen dem Handbuch <cite>The Way to Vibrant Health</cite>. Die Anleitungen fassen die Bewegungsabläufe auf Deutsch zusammen. Zeitangaben dienen der Orientierung. Du kannst früher aufhören.</p>
      <p>Im Stand wechselst du von der Vorbeuge zum aufrechten Stand und zum Bogen. Nach dem Bogen wiederholst du die Vorbeuge. Ab Übung 5 brauchst du eine Matte und Platz für die ausgestreckten Beine.</p>
      {lowenExercises.map(({ number, title, original, steps, notice, caution }) => (
        <details key={number} open={number === '1'} className="rounded-xl px-3" style={{ background: 'var(--bg2)' }}>
          <summary className="cursor-pointer py-3 font-bold">{number} · {title}</summary>
          <p className="mb-3 text-xs italic">{original}</p>
          {caution && <p className="mb-3"><strong>Hinweis von Relax</strong> · {caution}</p>}
          <ol className="list-decimal space-y-2 pl-5">
            {steps.map(step => <li key={step}>{step}</li>)}
          </ol>
          <p className="py-3" style={{ color: 'var(--muted)' }}><strong>Nachspüren</strong> · {notice}</p>
        </details>
      ))}
      <a className="block text-xs underline" href="https://www.lowenfoundation.org/product-page/the-way-to-vibrant-health-ebook" target="_blank" rel="noreferrer">Zum Übungshandbuch bei der Alexander Lowen Foundation (englisch)</a>
    </section>
  )
}
