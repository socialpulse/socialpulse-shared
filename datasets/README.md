# Datasets

Each dataset uses this layout:

```text
datasets/<dataset-id>/
  README.md          # meaning, fields, intended sites, known limits
  metadata.json      # validates against schemas/dataset-metadata.schema.json
  records.json       # or records.csv; named by metadata.json
```

There are no published datasets yet. This file creates the area without inventing facts or importing unverified records.

JSON record files contain an array of objects. CSV files contain a header row and UTF-8 text. Spreadsheet-bound CSV cells that begin with `=`, `+`, `-`, `@`, tab, or carriage return must be made formula-safe. Do not include HTML or executable code in data values.
