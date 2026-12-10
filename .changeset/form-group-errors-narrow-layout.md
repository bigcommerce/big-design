---
'@bigcommerce/big-design': patch
---

Fix `FormGroup` input errors appearing under the last field on narrow screens. Each error now appears under the field it belongs to when fields stack, and errors still appear below the group when fields are side by side. Groups with one or more than three fields always stack, so their errors appear under each field at every screen width.
