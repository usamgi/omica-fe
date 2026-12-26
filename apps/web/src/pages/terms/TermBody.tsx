import type { TermBlock, TermSection } from './documents/term-document';

interface TermBodyProps {
  sections: readonly TermSection[];
}

function Block({ block }: { block: TermBlock }) {
  if (typeof block === 'string') return <p>{block}</p>;
  if ('ol' in block) {
    return (
      <ol className="list-decimal pl-5">
        {block.ol.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
    );
  }
  if ('ul' in block) {
    return (
      <ul className="list-disc pl-5">
        {block.ul.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }
  return (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr>
          {block.table.head.map((cell) => (
            <th key={cell} className="border border-grey-100 bg-grey-50 px-2 py-1.5 font-semibold">
              {cell}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {block.table.rows.map((row) => (
          <tr key={row[0]}>
            {row.map((cell) => (
              <td key={cell} className="border border-grey-100 px-2 py-1.5 not-first:wrap-anywhere">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/**
 * @description 약관 상세 화면의 본문. 조마다 제목과 문단, 목록, 표를 차례로 그립니다.
 *
 * @remarks 문단 간격은 시안의 자리 표시와 같게 조 사이 34px, 조 안 14px입니다. 글자 크기는 시안에 없어 13px로 정했습니다.
 * @name TermBody
 */
export function TermBody({ sections }: TermBodyProps) {
  return (
    <div className="flex flex-col gap-8.5 px-5 py-6 text-[13px] leading-5.5 break-keep text-grey-600">
      {sections.map((section, index) => (
        <section key={section.heading ?? index} className="flex flex-col gap-3.5">
          {section.heading ? (
            <h2 className="text-body-s-semibold text-grey-900">{section.heading}</h2>
          ) : null}
          {section.blocks.map((block, blockIndex) => (
            <Block key={blockIndex} block={block} />
          ))}
        </section>
      ))}
    </div>
  );
}
