import { Link } from 'react-router'

export function InfosSeite() {
  return (
    <>
      <h1>Gut zu wissen</h1>
      <p>Die Deutsche Gesellschaft für Ernährung empfiehlt Erwachsenen mindestens 30 g Ballaststoffe am Tag. Weniger ist kein Grund zur Sorge, jedes Gramm mehr hilft.</p>

      <h2>Langsam steigern und trinken</h2>
      <p>Bist du viele Ballaststoffe nicht gewohnt, steigere die Menge nach und nach. Trinke genug dazu, denn Ballaststoffe binden Wasser. Bei einer Darmerkrankung sprich vorher mit deiner Ärztin oder deinem Arzt.</p>
      <p>Von Leinsamen solltest du höchstens 20 g am Tag und 15 g pro Mahlzeit essen. Das sind höchstens 2 Esslöffel am Tag.</p>

      <h2>Woher die Zahlen kommen</h2>
      <p>Es sind gerundete Richtwerte, vor allem von der Deutschen Gesellschaft für Ernährung, der DKV und den Helios Kliniken. Sorte und Zubereitung machen einen Unterschied. Bei Hülsenfrüchten weichen die Quellen stark voneinander ab.</p>
      <p>Nudeln, Reis, Couscous, Quinoa, Haferflocken und Müsli wiegst du trocken, also vor dem Kochen. Bei Hülsenfrüchten hast du unter „Genau eintragen“ die Wahl zwischen trocken und gekocht. Aus der Dose zählen sie als gekocht, abgetropft gewogen. Die Kacheln rechnen mit gekochten Hülsenfrüchten.</p>

      <h2>Deine Daten</h2>
      <p>Alles bleibt auf diesem Gerät. Es gibt kein Konto und kein Tracking. Wenn du im Browser die Websitedaten löschst, sind auch deine Einträge gelöscht.</p>
      <p>In den <Link to="/einstellungen">Einstellungen</Link> kannst du eine Sicherung erstellen und wiederherstellen.</p>

      <h2>Auf den Startbildschirm</h2>
      <p>Android: Öffne in Chrome das Menü mit den drei Punkten und wähle „Zum Startbildschirm hinzufügen“.</p>
      <p>iPhone: Tippe in Safari auf „Teilen“ und dann auf „Zum Home-Bildschirm“.</p>
      <p>Danach geht die App auch ohne Internet.</p>
    </>
  )
}
