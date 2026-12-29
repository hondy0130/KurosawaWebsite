import { getTranslations } from 'next-intl/server';
import PhraseText from './PhraseText';

type Stat = { value: string; suffix: string; label: string };

// 「顧客数（うち…）」のような補足を、かっこごと別の行に分ける。
// 「中華系 20%」のような数字や「韓国＆欧米系」は、途中で切り離さない。
function splitLabel(label: string): { main: string; note?: string } {
  const text = label
    .replace(/ (?=\d+%)/g, '\u00a0')
    .replace(/＆/g, '\u2060＆\u2060')
    .replace(/\/(?=\S)/g, '/\u200b');
  const match = /^(.+?)\s*([（(].+[）)])$/.exec(text);
  return match ? { main: match[1], note: match[2] } : { main: text };
}

export default async function Achievement() {
  const t = await getTranslations('Achievement');
  const stats = (t.raw('stats') as Stat[]).map((s) => ({ ...s, ...splitLabel(s.label) }));

  return (
    <section
      id="achievement"
      className="py-16 sm:py-20 md:py-24 lg:py-32 bg-gradient-to-b from-[#f6f7f6] via-[#eef4ea] to-[#f6f7f6] overflow-hidden"
    >
      <div className="w-full">
        {/* セクションヘッダー - 数字で見るセクション */}
        <div className="text-center mb-10 sm:mb-12 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <p className="text-xs sm:text-sm md:text-base text-[#84ab52] tracking-[0.25em] sm:tracking-[0.3em] uppercase font-light mb-2 sm:mb-3">
            By the Numbers
          </p>
          <h2 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-light text-gray-600 tracking-wide">
            Number of Kurosawa Consulting Vietnam
          </h2>
        </div>

        {/* 統計情報 - サービスカードとトーンを合わせて強調 */}
        <div className="mt-24 lg:mt-32 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-10 md:gap-12 lg:gap-8 xl:gap-16">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="text-center group bg-white/95 rounded-2xl border border-[#dde7d7] shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 px-2 py-6 sm:px-5 sm:py-7 lg:px-3 xl:px-5"
              >
                {/* 数値部分 */}
                <div className="mb-2 sm:mb-3 whitespace-nowrap group-hover:scale-105 transition-transform duration-300">
                  <span className="text-3xl sm:text-4xl md:text-5xl xl:text-6xl font-bold text-[#6f9b3e] tracking-tight">
                    {stat.value}
                  </span>
                  <span className="ml-1 text-lg sm:text-xl md:text-2xl xl:text-3xl font-normal text-gray-700">
                    {stat.suffix}
                  </span>
                </div>
                {/* ラベル部分 */}
                <div className="text-sm sm:text-base md:text-base text-gray-600 tracking-normal sm:tracking-wide font-light leading-relaxed text-balance [overflow-wrap:anywhere] [word-break:keep-all]">
                  <PhraseText>{stat.main}</PhraseText>
                  {stat.note && (
                    <span className="mt-1 block text-xs sm:text-sm tracking-normal text-balance">
                      <PhraseText>{stat.note}</PhraseText>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
