# 5 a-side (React)

Mission M4 · Full Contact Forms — Web Development I.

## How to use

1. Open a terminal in the project folder and run npm install (only the first time). Copy .env.example to .env.
2. Run npm run api to start the server (json-server, it saves the teams in db.json).
3. In another terminal run npm run dev and open the link that appears.
4. The page has two sections:
   - Register your team: a form to sign up a team in the league (name, captain, email, players, shirt colour, match days, level and phone). If something is wrong, the error appears under the field. Competitive teams must give a phone number.
   - Registered teams: the list of teams, with a counter of the spots left (the league has 8), a filter by level and buttons to mark a team as paid or delete it.
5. When the league reaches 8 teams, registrations close. If the server is off, the page shows an error message.
6. Bonus: if a team in db.json has wrong data (for example "players": "seven"), it is hidden and a yellow box explains what was wrong instead of breaking the page.

## Use of AI

I used claude code as a partner to code the app. Prompt Examples:

- "i want competitive teams to give something extra in the form, like a phone number, but casual teams shouldnt need it"
- "instead of the browser popup when deleting, can we put the confirmation inside the team card so it looks better?"

The 5 commits were made with claude code following my ideas and instructions. I made sure it only used things we have seen in the unit presentation or code logic that I understood. After each step I tested it myself with npm run dev (empty form, wrong data, server off, only keyboard and Windows Narrator) and checked that everything worked before committing to github.

Something that I decided was the rule that competitive teams must give a phone number, since their matches are more serious and the league needs to contact the captain quickly. I also asked to change the browser's delete popup for a confirmation inside the card, because it looked better.

## Autopsy

1. I decided to clear the form only when the server confirms that the team was saved. The alternative that I discarded was clearing it as soon as the user presses register, which looks faster, but if the server fails the user would lose everything they typed and would have to write it all again.

2. I decided to block the register button when the league is full and show a message explaining why. The alternative that I discarded was hiding the whole form, but then the user wouldn't understand where the form went.
