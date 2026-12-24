

## Naming Conventions

### tags
@ui @smoke         → Quick sanity suite  
@api @smoke        → API sanity  
@ui @regression    → Full UI regression.  
@api @regression   → Full API regression.  
@auth              → Auth-specific runs	  	
@positive  
@negative          → Negative test suite. 
@wip               → Work in progress (excluded from CI).  


### branch naming
feature/ui01-signup-form

---

## Known limitations

### Signup entry form validation (name/email)
- Special characters and very long values in the NAME field are accepted (no validation).
- Client-side validation is minimal; most validation is enforced server-side.
- A failed submission is only indicated by remaining on the current page — only the duplicate-email case has an explicit error message.

### Signup account information form validation
- Password field only enforces "not empty" — none of the standard NIST SP 800-63B / OWASP password rules are implemented server-side:
  - minimum length (typically 8 characters)
  - maximum length (typically 64–128 characters)
  - complexity (uppercase, lowercase, number, special character)
  - no spaces
- Title field is optional (no `required` attribute).
- Date of birth field is optional with no validation rules.
- Name field only enforces "not empty"; no other validation rules.
- Mobile number field accepts non-numeric input — it's a plain `type=text` input with no `pattern` attribute, so numeric format isn't enforced.

 ---

## bdd-planner-agent runtime prompt template

Feature:
Product Catalog

Entry Point:
<!-- Navigation path relative to the base URL -->
/product

Scenario Type:
BOTH

Charter:
In scope:
- All products are displayed on the products page
- When a product is chosen, product details can be displayed

Out of scope:
- Adding a product to the cart
- Wishlist functionality
- Search and filter behavior
- Any flow that requires authentication

Specific Cases to Cover:
- Verify that each product card shows name, price, and image
- Verify that clicking a product navigates to its detail page
- Verify that the detail page displays the correct product name, price, category, and availability
- Check behavior when navigating back to the product listing from a detail page

Output Filename:
products-catalog-raw.feature


<!------------------------ end -------------------------->


# bdd-generator-agent runtime prompt template
Read the feature file at the path below and generate or extend Playwright page object classes (locators and methods) accordingly.

Feature file: features/...
Follow all rules in copilot-instructions.md and .github/skills/auth-login/SKILL.md.
Inventory existing page objects, fixtures, and test data factories before generating code. Extend existing files if possible, do not duplicate.
Only update files in pages/, fixtures/ui-fixtures.ts, and data/ as needed. Do not generate step definitions or feature files.
Provide a summary report of changes and locator confidence.


# playwright-test-healer.agent runtime prompt
Debug and fix the scenario tagged with @ae04-1 in product-catalog.feature


<!------------------------ end -------------------------->


# debugger prompt template (with tags < >)

<error_context>
[chrome] › .features-gen/features/product/product-catalog.feature.spec.js:12:5 
Test: View all products and product details successfully
Tags: @product @positive @wip
</error_context>

<failure_message>
Error: expect(received).toBe(expected)
Expected: "Women > Tops"
Received: "Category: Women > Tops"
</failure_message>

<source_code>
at ../pages/ProductDetailPage.ts:84
82 |  for (const [field, value] of Object.entries(expected)) {
83 |    const actual = await this.getProductDetailFieldValue(field);
84 >    expect(actual).toBe(value);
85 |  }
</source_code>

<!-------------------------------------------------------->


## Copilot Files

1. **A contradiction.** `locator.instructions.md` mentions "child locators used by steps", but `steps.instructions.md` says no locators or `expect` in steps.
2. **Code that breaks the step rule.** `login.steps.ts` fills and clicks locators directly, and `product-catalog.ts` asserts in steps. Agents may copy this. I'd refactor the code, but "Never edit an existing step" would stop an agent doing it, so narrow that to the step's text and behavior.
3. **Repeated rules:**

| Repeated rule                                             | Keep it in                           |
| --------------------------------------------------------- | ------------------------------------ |
| Return types, `async/await`, `import type`, no `_` prefix | Global only                          |
| Thin steps, no selectors in steps                         | Steps file only                      |
| No hardcoded credentials (features, testdata, API)        | Move to global                       |
| Invalid-input override (twice within the testdata file)   | One bullet there; keep the steps one |

**Your 4 skills**

| Skill             | Verdict                                                                                                                                    |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `locator`         | Good. It points to the rules instead of copying them.                                                                                      |
| `login`           | Good. A clear procedure shared by agents.                                                                                                  |
| `consent-overlay` | Keep, but trim "Scenario Design" and "Agent Integration". Also, `browser_handle_dialog` is for native browser dialogs, not cookie banners. |
| `debugger`        | This is really a prompt. It has two frontmatter blocks and a vague description. Move it to `.github/prompts/debugger.prompt.md`.           |

**Optional:** the locator and page-object files both apply to `ui/**/*.ts`, so you could merge them. It saves almost nothing, and your locator skill and BDD generator agent refer to them by path, so I'd leave them.

**Rule of thumb**
- **Applies nearly always:** global file
- **Applies to certain files:** instruction file
- **A procedure for a certain task:** skill
- **Something you trigger by hand:** prompt file

I haven't changed anything. To apply these fixes, switch to an agent that can edit files; I'd start with items 1 and 2.

---

## CI/CD

`ci-main.yml`

It is setted to run:
- manually
- scheduled as weekly (commented out)
- with PR to main branch (commented out)
API tests are skipped due to ....
worklow has 5 sharded test runs
It runs through 3 browsers (so x3 tests)
It generates playwright HTML and Allure reports.
It publish Allure report in Github Pages

## Quarantining for flaky tests (Manual)

One job is added to `ci-main.yml` for quarantining flaky tests. 
- To quarantine flaky tests, the tests has flakiness are tagged as @qarantine
- Essential test run whit sharding is running by excluding this qarantined tests
- A new job is generated to run particulary qarantined tests
- the new job has no needs, so it runs alongside the shards.
-  failing quarantined test marks that job as failed, but not the workflow run. So main test run is not effected by this job.
-  Separate reports: merge-reports only downloads blob-report-* and allure-results-*, so quarantine results stay out of the main reports and GitHub Pages. A separate Playwright HTML report is generated for this flaky tests.
- Browsers:  Firefox and WebKit off by default in config file, so Chromium is enough here.