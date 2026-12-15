function hash(value: string): number {
  let total = 0;
  for (let index = 0; index < value.length; index += 1) {
    total = (total * 31 + value.charCodeAt(index)) % 9973;
  }
  return total;
}

function Motif({ seed }: { seed: string }) {
  const variant = hash(seed) % 4;
  const gold = "rgba(201, 162, 39, 0.6)";
  const faint = "rgba(250, 250, 255, 0.18)";

  if (variant === 0) {
    return (
      <g>
        {Array.from({ length: 9 }).map((_, row) =>
          Array.from({ length: 12 }).map((__, column) => (
            <circle
              key={`${row}-${column}`}
              cx={14 + column * 28}
              cy={18 + row * 26}
              r={(row + column) % 5 === 0 ? 2.6 : 1.2}
              fill={(row * 3 + column) % 7 === 0 ? gold : faint}
            />
          )),
        )}
      </g>
    );
  }

  if (variant === 1) {
    return (
      <g fill="none" stroke={gold}>
        {Array.from({ length: 7 }).map((_, index) => (
          <circle key={index} cx={252} cy={52} r={26 + index * 24} strokeWidth={index % 2 === 0 ? 1.2 : 0.6} />
        ))}
      </g>
    );
  }

  if (variant === 2) {
    return (
      <g>
        {Array.from({ length: 14 }).map((_, index) => (
          <rect
            key={index}
            x={12 + index * 23}
            y={index % 3 === 0 ? 24 : 60}
            width={1.2}
            height={index % 3 === 0 ? 160 : 108}
            fill={index % 4 === 0 ? gold : faint}
          />
        ))}
      </g>
    );
  }

  return (
    <g stroke={gold} strokeWidth={1.1} fill="none">
      {Array.from({ length: 16 }).map((_, index) => (
        <path key={index} d={`M${-40 + index * 26} 240 L${60 + index * 26} 0`} />
      ))}
    </g>
  );
}

export function CourseCover({
  seed,
  subjectName,
  title,
  className = "",
}: {
  seed: string;
  subjectName: string;
  title: string;
  className?: string;
}) {
  return (
    <div className={`relative overflow-hidden bg-navy ${className}`} aria-hidden="true">
      <svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <Motif seed={seed} />
      </svg>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-deep/95 to-navy-deep/0 p-4 pt-10">
        <p className="text-[11px] font-semibold text-gold-soft">{subjectName}</p>
        <p className="mt-1 text-[15px] font-semibold leading-snug text-paper">{title}</p>
      </div>
    </div>
  );
}
