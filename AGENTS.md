# AGENTS.md

This document provides a summary of the project, its features, and the technical decisions made during its development. It is intended to be a reference for AI agents to quickly understand the context of the project.

## Project Overview

This project is a Visual Studio Code extension named "Problems as File". Its primary purpose is to export all the problems listed in the VS Code "Problems" tab into a file within the current workspace. This allows developers to easily share, analyze, or process the list of errors, warnings, and other diagnostics.

## Core Features

- **Export Problems:** The extension can export all diagnostics from the workspace to a file.
- **Configurable Formats:** The output format can be configured to be either JSON or XML.
- **Configurable File Name:** The name of the output file can be customized.
- **Interval-based Export:** The extension can be configured to automatically export problems at a specified interval (in seconds).
- **Silent Interval Export:** When running on an interval, the extension runs silently in the background without showing a notification for each export.
- **Manual Export:** A command is available to manually trigger the export, which will show a notification upon completion.

## Technical Decisions

- **Language:** The extension is written in TypeScript.
- **Dependencies:**
    - `fast-xml-parser`: This library was chosen to handle the conversion of the problems data to XML format.
- **Data Structure for Export:**
    - To ensure all information is captured, the extension exports the entire diagnostic object as provided by the VS Code API, with the addition of the file path (`resource`).
    - To handle the `range` object correctly in both JSON and XML formats, it is explicitly transformed into a plain object with `start` and `end` properties, each containing `line` and `character`. This avoids issues with the default serialization of the `vscode.Range` class, which was causing unreadable tags in the XML output.
- **CSV Support (Removed):**
    - Initial plans included CSV as an output format, and the `papaparse` library was added for this purpose.
    - Due to the complexity of flattening the deeply nested and unpredictable structure of diagnostic objects into a flat CSV file, the decision was made to remove this feature for now. The `papaparse` dependency was subsequently removed.
- **Linting and Formatting:**
    - The project uses Biome for linting and formatting to maintain code quality and consistency.
    - The command `pnpm run lint` is used to check the code, and `pnpm run lint -- --apply` can be used to automatically fix issues.

## Project Setup

To set up the project, run the following command in the root directory:

```bash
pnpm install
```

This will install all the necessary dependencies.
