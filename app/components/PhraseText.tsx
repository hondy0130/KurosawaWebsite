import { Fragment } from 'react';
import { useLocale } from 'next-intl';

// 直後で改行してよい文字：読点・句点・中黒と、漢字・カタカナ・英数字・「 の前にあるひらがな。
// 「ご要望」「お客様」のような語は、接頭辞の前で区切る。
// （古い Safari が対応していないため、後読み (?<=) は使わない）
const PHRASE_END =
  /[、。・](?!$)|(?![おご])[ぁ-ん](?=[一-龠ァ-ヶA-Za-z0-9「])|[なのにをはがで](?=[おご][一-龠])|ー(?=[A-Z])/g;

export function splitPhrases(text: string): string[] {
  return text
    .replace(/」(?=[ぁ-ん])/g, '」\u2060') // 「…」の直後の助詞を行頭に送らない
    .replace(PHRASE_END, '$&\n')
    .split('\n');
}

/**
 * 日本語の文章を、単語の途中ではなく文節の切れ目で改行させる。
 * 日本語以外の言語では、そのまま表示する。
 */
export default function PhraseText({ children }: { children: string }) {
  const locale = useLocale();
  if (locale !== 'ja') return children;
  return (
    <span className="[line-break:strict] [overflow-wrap:anywhere] [word-break:keep-all]">
      {splitPhrases(children).map((phrase, i) => (
        <Fragment key={i}>
          {i > 0 && <wbr />}
          {phrase}
        </Fragment>
      ))}
    </span>
  );
}
