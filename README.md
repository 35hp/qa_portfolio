# QA Portfolio

This is a QA portfolio to be sent in cover letter.

## SQL

SQL scripts use Chinook DB (https://github.com/lerocha/chinook-database) to provide data for queries.\
DBeaver (https://dbeaver.io/) was used to write queries.\
SQL Lite (https://sqlite.org/index.html) was used as a DB connection type.

## API

Public API under test: https://www.freetogame.com/api-doc, No auth required.\
Requests use Postman (https://www.postman.com/downloads/) for automation.\
Interviewer can export JSONs ([Manual](./API/Postman/portfolioQA_FreeToGame_manual.postman_collection.json), [Automation](./API/Postman/portfolioQA_FreeToGame_automation.postman_collection.json) and [Environment](./API/Postman/Production.postman_environment.json)) for review.

## TestCases
Site under test: SauceDemo (https://www.saucedemo.com/), a demo online shop. Covered: login, menu & logout, product catalog, cart, checkout, access control, special users, UI and end-to-end flows.\
50 manual test cases in 10 suites, plus a 25-check Smoke Test and a Regression Run tab for recording results.\
Each case has an ID, title, priority (P0-Critical to P3-Low), type (Positive, Negative, Boundary, E2E, etc.), preconditions / test data, numbered steps and an expected result for each step.\
Interviewer can review the [Excel file](./TestCases/SauceDemo_Test_Cases_Final.xlsx) or a [CSV preview](./TestCases/SauceDemo_Test_Cases_Preview.csv) viewable on GitHub.
