# Skill Mapper

Der Skill Mapper zeigt HSG-Masterstudierenden direkt in Biddit, welche Kurse zu
ihrem Wunschjob passen. Er gleicht die Skills aus den Kursmerkblättern mit den
Anforderungen der gewählten Zieljobs ab und macht sichtbar, welche Skills noch
fehlen und wie stark KI sie betrifft.

Entstanden ist er im Kurs «FPV: Design Thinking für Digitale Innovation» an der
Universität St.Gallen (HS26, Gruppe 1). Im Code heisst die Funktion
`skillMaster`, das war der Arbeitstitel.

![Biddit mit Skill Mapper: links Skill-Profil und Kursliste, rechts ein Kurs mit Match und Skills](../../../../docs/skill-master/images/skill-mapper-kursdetails.png)

*Prototyp mit Beispielprofil. Die ECTS-Angaben im Bild sind Platzhalter.*

## Was er kann

| Funktion | Nutzen |
| --- | --- |
| **Skill-Profil** | Bis zu 3 Zieljobs wählen oder ein Stelleninserat einfügen, CV oder LinkedIn-Profil als PDF laden, Interessen angeben. Pro Zieljob aus dem Katalog führt ein Link zu offenen Stellen auf jobs.ch. |
| **Match pro Kurs** | Die Kursliste ist danach sortiert, wie gut ein Kurs zu Zieljobs und Interessen passt. |
| **KI-Exposition** | Jeder Kurs ist als KI-resilient, teilweise oder stark automatisierbar eingestuft. |
| **Skills laut Merkblatt** | Für jeden Kurs: welche Skills er vermittelt, mit Beitrag in Punkten und Textstelle als Beleg. |
| **Skill-Gap** | Stand, Ziel und geplanter Stand pro Skill. Empfohlene Kurse lassen sich mit einem Klick planen und in die Kursauswahl von Biddit übernehmen. |

![Skill-Gap-Ansicht mit Kennzahlen und einem Balken pro Skill](../../../../docs/skill-master/images/skill-mapper-skill-gap.png)

## Wie gerechnet wird

- **Lücke** = Zielwert minus heutiger Stand. Zielwerte: 80 Punkte für
  essenzielle und 50 für optionale Skills des Zieljobs.
- **Heutiger Stand** = höherer Wert aus CV (40) und Selbsteinschätzung
  (0, 40 oder 70), plus die Beiträge besuchter Kurse, höchstens 100.
- **Match** = 60 % Zieljob-Fit (wie viel der Kurs zu offenen Lücken beiträgt)
  + 40 % Interessen-Fit. Ohne Interessen zählt nur der Zieljob-Fit. Ab 50 % gilt
  ein Kurs als passend.
- **KI-Exposition eines Kurses** = Mittelwert der KI-Werte seiner Skills,
  gewichtet nach ihrem Beitrag. Bis 35 gilt er als KI-resilient, bis 55 als
  teilweise, darüber als stark automatisierbar.
- **Verifiziert** heisst ein Skill, wenn ihn ein besuchter oder gebuchter Kurs
  laut Merkblatt vermittelt. Es ist kein Kompetenztest.

Alle Regeln stehen in [`domain/match.js`](domain/match.js).

## Woher die Daten kommen

- **Kurse:** 24 Kursmerkblätter des HS26. Claude hat daraus die Skills
  zugeordnet, jede Zuordnung mit Textbeleg
  ([`HS26.json`](../../../public/skill-master/HS26.json)).
- **Skills und Zieljobs:** 53 Skills und 19 Zieljobs, abgeglichen mit ESCO
  v1.2.1, der EU-Klassifikation für Berufe und Skills
  ([Methode](../../../scripts/esco/README.md)). 45 Skills und 17 Zieljobs haben
  eine klare Entsprechung.
- **Datenschutz:** Das Profil liegt nur im Browser. Der CV wird dort gelesen,
  sein Text wird weder gespeichert noch verschickt.

## Was noch offen ist

Der Skill Mapper ist ein Prototyp und nicht Teil der offiziellen Biddit-Version.

- **Zuordnung der Skills:** noch von niemandem unabhängig geprüft. Geplant sind
  zwei Codierende und Krippendorffs Alpha
  ([Vorgehen](../../../scripts/contribution/README.md)).
- **KI-Werte:** Schätzwerte von Claude. Die Definition lehnt sich an Eloundou et
  al. (2024) an, die Schwellen sind ein Projektentscheid. Geplant ist ein
  Expertenpanel ([Vorgehen](../../../scripts/ai-exposure/README.md)).
- **Gewichte und Zielwerte:** eigene Modellannahmen, noch nicht kalibriert.
- **CV und Inserate:** werden über Stichwörter erkannt. Das sagt nichts über die
  Tiefe eines Skills.

## Aufbau des Codes

| Ordner | Inhalt |
| --- | --- |
| [`components/`](components) | Oberfläche: Profil-Assistent, Match, Skill-Tabelle, Skill-Gap-Ansicht |
| [`domain/`](domain) | Rechenregeln und Textanalyse, unabhängig von der Oberfläche |
| [`state/`](state) | Profil und Planung, PDF-Auslesen |
| [`data/`](data) | Katalog der Skills und Zieljobs, Interessen, Stichwörter |
| [`__tests__/`](__tests__) | Automatische Tests |

[`index.js`](index.js) ist die einzige Schnittstelle zum übrigen Biddit, mit
einer Ausnahme: Der Reiter «Skill-Gap» lädt seine Ansicht direkt.
[Alle Änderungen gegenüber Biddit](https://github.com/salehalabbadie-pixel/Biddit2/compare/dev...feature/skill-master-demo)

## Lokal starten

Voraussetzung ist Node.js ab Version 20. Die App verlangt ein HSG-Login.

```bash
git clone --branch feature/skill-master-demo https://github.com/salehalabbadie-pixel/Biddit2.git
cd Biddit2/app
npm install
npm start
```

Danach <http://localhost:3000> öffnen, anmelden, das Semester HS26 wählen und
über der Kursliste auf «Skill Mapper» klicken.

Die Tests laufen ohne Login:

```bash
npx vitest run src/features/skillMaster
```

## Hilfsmittel und Lizenz

- **KI-Unterstützung:** Der Code ist mit Claude (Anthropic) entstanden und in den
  Commits entsprechend ausgewiesen.
- **Grundlage:** [Biddit2](https://github.com/studentenschaft/Biddit2) der
  Studentenschaft der Universität St. Gallen, [CC BY-NC-SA 4.0](../../../../LICENSE).
  Der Skill Mapper steht unter derselben Lizenz.

## Quellen

- Eloundou, T., Manning, S., Mishkin, P., & Rock, D. (2024). GPTs are GPTs: Labor
  market impact potential of LLMs. *Science, 384*(6702), 1306–1308.
  <https://doi.org/10.1126/science.adj0998>
- European Commission. (2025). *ESCO: European Skills, Competences, Qualifications
  and Occupations* (Version 1.2.1). <https://esco.ec.europa.eu>
