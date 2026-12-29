import { Fragment } from 'react';
import { useLocale } from 'next-intl';

// 直後で改行してよい文字：読点・句点・中黒と、漢字・カタカナ・英数字・「 の前にあるひらがな。
// 「ご要望」「お客様」のような語は、接頭辞の前で区切る。
// （古い Safari が対応していないため、後読み (?<=) は使わない）
const PHRASE_END =
  /[、。・](?!$)|(?![おご])[ぁ-ん](?=[一-龠ァ-ヶA-Za-z0-9「])|[なのにをはがでる](?=[おご][一-龠])|は(?=どの)|ー(?=[A-Z])/g;

export function splitPhrases(text: string): string[] {
  return text
    .replace(/」(?=[ぁ-ん])/g, '」\u2060') // 「…」の直後の助詞を行頭に送らない
    .replace(PHRASE_END, '$&\n')
    .split('\n');
}

/**
 * サービス名のような短い見出し用。漢字・英字とカタカナの境目でも改行できるようにする。
 * 例：「会計税務｜コンサルティング」「M&A｜アドバイザリー」
 */
export function withWordBreaks(text: string): string {
  return text.replace(/[一-龠A-Z](?=[ァ-ヶ])|[ァ-ヶー](?=[一-龠])/g, '$&\u200b');
}

// ベトナム語は1つの単語が空白で分かれるため、途中で改行されると読みにくい語をつなぐ
const VI_COMPOUNDS =
  /kiểm toán viên|kế toán viên|lao động|pháp lý|pháp luật|doanh nghiệp|Việt Nam|Nhật Bản|kinh doanh|đầu tư|giấy phép|chứng nhận|kế toán|kiểm toán|báo cáo|hợp đồng|thủ tục|chiến lược|thị trường|dịch vụ|tư vấn|hỗ trợ|chuyên gia|chuyên sâu|chuyên ngành|hoạt động|vận hành|hiệu quả|giải pháp|giải quyết|tranh chấp|rủi ro|quy định|nội quy|đội ngũ|đăng ký|triển khai|thành lập|công ty|khách hàng|nhân viên|bình quân|hằng năm|tăng trưởng|công chứng|Hàn Quốc|Trung Quốc|Hoa kiều|Âu Mỹ|mua bán|sáp nhập|\d+ người/gi;

/**
 * 単語の途中で改行されないようにする。
 * 日本語は文節の切れ目で改行し、ベトナム語は主な熟語をつなげる。他の言語はそのまま表示する。
 */
export default function PhraseText({ children }: { children: string }) {
  const locale = useLocale();
  if (locale === 'vi') return children.replace(VI_COMPOUNDS, (w) => w.replace(/ /g, '\u00a0'));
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
