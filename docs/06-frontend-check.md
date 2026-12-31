# SchemaLens: frontend check

Manual test of the frontend with mocked data (homework 6).

- **Date:** December 30, 2026
- **Browser:** Chrome on macOS. Safari, Firefox and screen readers were not tested.
- **Data:** the example schema and the mock accounts from the [README](../README.md)

## 1. Happy path

| Step                                                     | Criterion | Result                                                                                 | Issue |
| -------------------------------------------------------- | --------- | -------------------------------------------------------------------------------------- | ----- |
| Follow the README in an empty folder                     |           | Pass                                                                                   | 1     |
| Sign in as the first user                                | AC-1      | Pass: New review opens                                                                 | 2     |
| Load the example and start a review                      | AC-2      | Pass: 7 findings, from the rules and from AI, with patches                             | 3, 4  |
| Select findings in the list and in the code              | AC-7      | Pass: the line is highlighted, the card opens                                          | 5     |
| Accept two patches, reject one, reload the page          |           | Pass: the decisions stay                                                               |       |
| Apply                                                    | AC-3      | Pass: only the accepted changes are in the result; the official DBML parser accepts it | 6     |
| Copy and download the result                             | AC-4      | Pass: both texts are the same                                                          |       |
| Open the review again from My reviews                    | AC-5      | Pass: the same findings, decisions and result                                          |       |
| Delete a review from the list and from its page          |           | Pass: it is gone, its address shows Not found                                          | 7     |
| Sign in as the second user, open the first user's review | AC-6      | Pass: Not found, an empty list                                                         | 8     |

## 2. Other checks

| Check                                                        | Result                                                           | Issue  |
| ------------------------------------------------------------ | ---------------------------------------------------------------- | ------ |
| Wrong password                                               | Pass: one message, the email stays                               |        |
| Schema errors: syntax, no tables, too many tables, too large | Pass: the text stays, the line of a syntax error is marked       | 9      |
| Daily limit of 10 reviews                                    | Pass                                                             | 10     |
| Failed AI analysis, retry                                    | Pass: 3 findings are added, the decisions stay                   | 11, 12 |
| Finish without patches                                       | Pass: "No changes were applied."                                 |        |
| Leave the page while a review runs                           | Pass: the review appears in the list, no redirect                |        |
| Keyboard only: sign in, decide, apply, delete                | Pass                                                             |        |
| Window from 1100 to 2560 px (sign in up to 3840 px)          | Pass                                                             | 13     |
| Same look as the design                                      | Pass, apart from small differences such as 1 px in button labels |        |

Changed on purpose after the comparison with the design: hover and press effects, findings grouped by severity, a second click closes a card, animations, and a zoom in the sign-in lens.

## 3. Issues

| No. | Issue                                                                                           | Status                                                                 |
| --- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| 1   | The README named a Node version that is too old for `react-router`                              | **Fixed**                                                              |
| 2   | After sign-out the Back button could open a page from the browser cache                         | **Fixed**                                                              |
| 3   | With a visible scrollbar the caret was 15 px away from the text in long lines                   | **Fixed**                                                              |
| 4   | Grammarly worked inside the schema editor                                                       | **Fixed**                                                              |
| 5   | A selected card could hide under the header when a long card above it closed                    | **Fixed**                                                              |
| 6   | "0 accepted, 0 rejected" was shown for a moment after Apply                                     | **Fixed**                                                              |
| 7   | The second click of a double click on "Delete review" opened another review                     | **Fixed**                                                              |
| 8   | After a change of user the Back button could show the list of the previous user                 | **Fixed**                                                              |
| 9   | The check knows only brackets, tables and limits, so a wrong reference passes                   | **Deferred** to homework 8: the backend uses the official parser       |
| 10  | Two requests at the same moment could both pass the first limit check                           | **Deferred** to homework 8: the server must count a run when it starts |
| 11  | A completed review did not say that the AI analysis had failed                                  | **Fixed**                                                              |
| 12  | After leaving the page a running retry can be started again                                     | **Deferred** to homework 9: the server must refuse the second one      |
| 13  | The page moves a few pixels sideways when a scrollbar appears                                   | **Deferred**: reserved space left an empty strip, which looks worse    |
| 14  | No message for network errors, the sign-in limit (AUTH-5) or an expired session                 | **Deferred** to homework 9: there are no requests yet                  |
| 15  | With thousands of lines the editor and the review page are slow (about 0.1 to 0.3 s per action) | **Deferred**: usual schemas are far smaller                            |
