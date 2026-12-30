import { useState } from 'react';
import CopyButton from '../../components/CopyButton';
import ToolShell from '../../components/ToolShell';

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
}

function base64ToUtf8(b64: string): string {
  const binary = atob(b64.trim());
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export default function Base64EncoderDecoderPage() {
  const [input, setInput] = useState('Hello, Overtime Tools!');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  function handleEncode() {
    setError('');
    try {
      setOutput(utf8ToBase64(input));
    } catch {
      setError('Unable to encode input.');
    }
  }

  function handleDecode() {
    setError('');
    try {
      setOutput(base64ToUtf8(input));
    } catch {
      setError('Input is not valid Base64.');
      setOutput('');
    }
  }

  return (
    <ToolShell
      title="Base64 Encoder/Decoder"
      description="UTF-8 safe Base64 encoding and decoding entirely inside your browser."
      categoryId="developer-tools"
      maxWidthClass="max-w-5xl"
    >
      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleEncode}
          className="cursor-pointer border border-black bg-black px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
        >
          Encode to Base64
        </button>
        <button
          type="button"
          onClick={handleDecode}
          className="cursor-pointer border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
        >
          Decode from Base64
        </button>
        <button
          type="button"
          onClick={() => {
            setInput(output);
            setOutput(input);
            setError('');
          }}
          disabled={!output}
          className="cursor-pointer border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-black hover:border-black disabled:opacity-40 dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
        >
          Swap
        </button>
        <button
          type="button"
          onClick={() => {
            setInput('');
            setOutput('');
            setError('');
          }}
          className="cursor-pointer border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
        >
          Clear
        </button>
      </div>

      {error && (
        <div className="mb-4 border border-black bg-neutral-100 px-4 py-3 text-xs text-black dark:border-white dark:bg-neutral-900 dark:text-white">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Input</span>
          <textarea
            rows={10}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            className="w-full border border-neutral-300 bg-white p-4 font-mono text-xs text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white"
          />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Output</span>
            <CopyButton text={output} />
          </div>
          <textarea
            rows={10}
            value={output}
            readOnly
            placeholder="Result appears here..."
            className="w-full border border-neutral-300 bg-neutral-50 p-4 font-mono text-xs text-black focus:outline-none dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
          />
        </div>
      </div>
    </ToolShell>
  );
}
