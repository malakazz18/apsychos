// Original single-stroke capitals with a broken second pencil stroke.
const strokes: Record<string, string> = {
  A:"M0 25 5 1 12 24 M2 16 10 15", B:"M2 25 1 1 Q18 0 4 12 Q21 16 2 24",
  C:"M11 3 7 1 1 8 2 21 9 24 12 21", D:"M2 25 1 0 9 6 12 15 8 22 2 24",
  E:"M12 2 1 1 2 24 12 23 M2 12 9 11", F:"M2 25 1 2 13 1 M2 12 10 11",
  G:"M12 4 7 1 1 8 2 20 8 25 12 20 11 14 7 15",
  H:"M1 0 2 25 M12 1 11 25 M1 14 12 11", I:"M3 2 9 1 M6 1 7 24 M3 25 10 24",
  K:"M2 0 3 25 M12 2 3 14 13 25", L:"M1 0 2 24 12 23", M:"M1 25 2 1 7 14 12 2 14 25",
  N:"M1 25 2 2 11 24 12 0", O:"M6 0 1 8 2 19 7 25 12 18 11 7 6 1",
  P:"M2 26 1 2 7 1 12 5 10 11 3 14", R:"M2 25 1 2 7 1 12 6 9 11 3 13 13 25",
  S:"M12 4 7 1 2 5 1 9 11 17 10 22 4 25 0 21", T:"M0 2 14 1 M7 1 8 25",
  U:"M1 1 2 20 6 25 11 20 12 0", V:"M0 1 6 25 12 0", W:"M0 1 3 25 8 12 12 24 15 0",
  Y:"M0 1 6 13 12 0 M6 12 7 26",
};

export default function Lettering({ text }: { text: string }) {
  const letters = [...text.toUpperCase()];
  return <><span className="sr-only">{text}</span><svg aria-hidden="true" className="lettering"
    viewBox={`-2 -3 ${letters.length * 18 + 2} 32`}>
    {letters.map((letter, i) => strokes[letter] && <g key={i} transform={`translate(${i * 18} ${Math.sin(i * 4)}) rotate(${Math.sin(i) * 3})`}
      fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d={strokes[letter]} /><path d={strokes[letter]} transform="translate(-.9 .8) skewX(3)" strokeWidth=".6" strokeDasharray="8 3 2 1" />
    </g>)}
  </svg></>;
}
