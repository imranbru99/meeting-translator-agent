## Contact

Imran Ahmed  
me@imrandev.bd  
https://github.com/imranbru99

Website: https://imrandev.bd

## Features

- **Labeled paste.** A session stores the title, the time the room met, and the raw transcript. Lines are read as Name: text.
- **Shared glossary.** Source and target live in one list. Longer phrases match before shorter words, and the match respects word boundaries.
- **Second wording.** Each minute line keeps the original sentence and a swapped copy. Only glossary terms change. Nothing is sent to a translation service.
- **Speaker blocks.** Consecutive lines from the same person form one section. When someone else speaks, a new block starts, even if the first person returns later.
- **First-sentence headers.** The italic heading is the first sentence of the block, taken from the original line. Titles such as Dr. do not end the sentence early.
- **MINUTES_BUILD.** Saving a session queues a job. The worker rewrites minute lines when the minutesEnabled setting is on.
