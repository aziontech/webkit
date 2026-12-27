# The property filter

How one `PropertyFilter` replaces the search field and the Selects, and which columns it filters.

## Declare the properties

One `PropertyFilter` replaces the search field and every per-column Select. Typing suggests a property,
then an operator, then a value; each choice is a removable token (`Status = Active`); text typed without
a property is a free-text token that searches every text field. The page declares the properties:

```js list-page.vue
const properties = [
  { key: 'name', label: 'Name' },
  {
    key: 'status',
    label: 'Status',
    options: [{ value: 'Active' }, { value: 'Inactive' }]
  },
  { key: 'owner', label: 'Author', options: owners.map((value) => ({ value })) },
  { key: 'requests', label: 'Requests', type: 'number' }
]
```

## Which columns become properties

- **Enumerable column: a property with `options`.** Status, type, environment, runtime, author. Options
  are suggested and printed by label in the token.
- **Number or date column: a property with `type: 'number'` / `'date'`**, which offers `>`, `<`, `>=`,
  `<=` as well as `=` and `!=`.
- **Reference column (another resource: the organization, the assignee): a property whose values
  come from `loadValues`**, the `PropertyFilter` prop that fetches the values for the typed text. The
  suggestion and the token print the name, the query keeps the ID; nobody types an ID into a filter.
  It is the filter form of the searchable picker in [Forms](../../azion-ui-form/SKILL.md) (Pick the control from the kind of value).
- **Date column on a time-ordered list: a `DateRangePicker` next to the filter** when the period is
  the main question (logs, activity, invoices); a `type: 'date'` property when it is one filter among
  many. Never a text token holding an ISO date.
- **Free-text column: a plain property** (name, domain); the free-text token covers it too, so keep
  only the ones people name ("Name contains api").
- **A column with two values that are never both interesting: nothing.**
- A property does not have to be a column: "Author" can be the avatar on the Last Modified cell.

## The order of the options

**Order the options the way the domain does**, not alphabetically, when the domain has an order
(Production · Staging · Development).

## How tokens combine

Tokens combine with **Match all** (and) by default; **Match any** (or) appears with two tokens or more.
Bind `totalCount` (it comes in `propertyFilterProps`) so the count is announced after each change.
