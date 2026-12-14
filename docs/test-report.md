# Test Report

| ID | Feature | Test case | Expected | Actual | Status |
|---|---|---|---|---|---|
| T1 | Register | Valid details | 201 + token | | |
| T2 | Login | Wrong password | 401 | | |
| T3 | RBAC | Citizen calls /api/admin/stats | 403 | | |
| T4 | Complaint | Citizen creates complaint | 201 | | |
| T5 | Ward rule | Official updates other ward's complaint | 403 | | |
