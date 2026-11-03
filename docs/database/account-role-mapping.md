# Demo fixture accounts -> role

Exported from the running database. One role each; no passwords or hashes here (see the README for the shared FAKE demo password).

| Email | Name | Role | Seller approved |
|---|---|---|---|
| admin@nexus-demo.invalid | Demo Admin | ADMIN | - |
| buyer-a@nexus-demo.invalid | Demo Buyer A | BUYER | - |
| buyer-b@nexus-demo.invalid | Demo Buyer B | BUYER | - |
| seller-a@nexus-demo.invalid | Demo Seller A | SELLER | yes |
| seller-b@nexus-demo.invalid | Demo Seller B | SELLER | yes |
| support@nexus-demo.invalid | Demo Support | SUPPORT | - |

## V17 migration evidence for the demo fixtures (immutable table `account_role_migration`)

| Email | Roles before | Role after | Rule |
|---|---|---|---|
| admin@nexus-demo.invalid | {ADMIN} | ADMIN | explicit demo-identity mapping |
| buyer-a@nexus-demo.invalid | {BUYER} | BUYER | explicit demo-identity mapping |
| buyer-b@nexus-demo.invalid | {BUYER} | BUYER | explicit demo-identity mapping |
| seller-a@nexus-demo.invalid | {BUYER,SELLER} | SELLER | explicit demo-identity mapping |
| seller-b@nexus-demo.invalid | {BUYER,SELLER} | SELLER | explicit demo-identity mapping |
| support@nexus-demo.invalid | {SUPPORT} | SUPPORT | explicit demo-identity mapping |
