# Beta Code

## About

Beta Code is a command-line AI coding assistant powered by Groq and LangGraph. It
provides an interactive terminal chat and can inspect, create, update, and list
files in the directory where it is run.

Use the `beta` command to start a session. Enter `/bye` to exit.

## Installation

### Prerequisites

- Node.js 18 or newer
- npm
- A Groq API key

### Steps

1. Clone the repository and enter the project directory:

   ```bash
   git clone <repository-url>
   cd Beta-Code
   ```

2. Install the project dependencies:

   ```bash
   npm install
   ```

3. Link the CLI globally so the `beta` command is available:

   ```bash
   npm link
   ```

## Configuration

On the first run, Beta Code asks for a Groq API key:

```bash
beta
```

Enter the key when prompted. The application validates the key against Groq and
saves it in `~/.beta/settings.json`.

Example settings file:

```json
{
  "apiKey": "your-groq-api-key"
}
```

The key can also be changed manually by editing `settings.json`. Keep this file
private and do not commit your API key to source control.
