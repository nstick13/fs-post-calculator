## Packages
papaparse | For parsing CSV files on the client side
@types/papaparse | Type definitions for papaparse

## Notes
The application expects the following CSV files to be available at the public root:
- /data/fspay.csv
- /data/posts.csv
- /data/spendable_income.csv
If these files are placed elsewhere, you may need to update the fetching paths in the use-data hook.
