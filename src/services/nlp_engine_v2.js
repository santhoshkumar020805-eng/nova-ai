// new unified nlp_engine logic to be swapped in
import { useState } from 'react';

const STOP_WORDS = new Set(['the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'or', 'but', 'in', 'with', 'to', 'of', 'for', 'it', 'this', 'that']);

// Since we are running in browser via Vite, we can fetch public assets or static imports
// However, the cleanest way to dynamically load 10 massive text files in Vite without
// cluttering the bundle is doing a dynamic import of raw text if we configure Vite for it,
// OR we can just wrap our generated files into JS exports during build.
// Since we already generated .txt files, we'll write a dynamic loader.
