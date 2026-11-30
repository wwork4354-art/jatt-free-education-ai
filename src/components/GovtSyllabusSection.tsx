import { useRef, useState } from "react";
import {
  BookOpen,
  FileText,
  FileUp,
  Loader2,
  MessageSquareText,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  EducationLevel,
  Language,
  UploadedBookRecord,
} from "../types/education";
import { EDUCATION_LEVEL_OPTIONS, getUiCopy } from "../data/translations";
import {
  cleanBookRawText,
  extractTextFromPdfBuffer,
} from "../utils/bookParser";
import { hasSuspiciousPayload, sanitizeTextInput } from "../utils/security";
import { safeFetchJson } from "../utils/safeFetch";

const MAX_BOOK_FILE_BYTES = 3.5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set(["txt", "md", "csv", "pdf"]);

interface GovtSyllabusSectionProps {
  language: Language;
  uploadedBooks: UploadedBookRecord[];
  isProcessingBook: boolean;
  bookError: string | null;
  isUploaderOpen: boolean;
  onToggleUploader: (open: boolean) => void;
  onSubmitBook: (payload: {
    title: string;
    educationLevel: Exclude<EducationLevel, "all">;
    content: string;
    sourceType: "file" | "pasted";
    fileName?: string;
  }) => Promise<void>;
  onOpenBookCourse: (book: UploadedBookRecord) => void;
  onAskTutorAboutBook: (book: UploadedBookRecord) => void;
  onDeleteBook: (bookId: string) => void;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 8192;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const sub = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...sub);
  }
  return btoa(binary);
}

export function GovtSyllabusSection({
  language,
  uploadedBooks,
  isProcessingBook,
  bookError,
  isUploaderOpen,
  onToggleUploader,
  onSubmitBook,
  onOpenBookCourse,
  onAskTutorAboutBook,
  onDeleteBook,
}: GovtSyllabusSectionProps) {
  const copy = getUiCopy(language);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [bookTitle, setBookTitle] = useState("");
  const [bookLevel, setBookLevel] =
    useState<Exclude<EducationLevel, "all">>("school");
  const [pastedText, setPastedText] = useState("");
  const [fileName, setFileName] = useState<string | undefined>(undefined);
  const [sourceType, setSourceType] = useState<"file" | "pasted">("pasted");
  const [isExtractingFile, setIsExtractingFile] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLocalError(null);

    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      setLocalError(copy.govtBookFileLabel);
      return;
    }

    if (file.size > MAX_BOOK_FILE_BYTES) {
      setLocalError(copy.govtBookFileTooLarge);
      return;
    }

    const baseTitle = sanitizeTextInput(
      file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "),
      100
    );
    if (!bookTitle && baseTitle) {
      setBookTitle(baseTitle);
    }

    setIsExtractingFile(true);
    try {
      if (ext === "pdf") {
        const buffer = await file.arrayBuffer();
        let extracted = await extractTextFromPdfBuffer(buffer);

        if (extracted.length < 80) {
          if (typeof navigator !== "undefined" && !navigator.onLine) {
            setLocalError(copy.govtBookPdfOfflineHint);
          } else {
            const pdfBase64 = arrayBufferToBase64(buffer);
            const result = await safeFetchJson<{
              text?: string;
              error?: string;
            }>(
              "/api/extract-pdf-text",
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  fileName: sanitizeTextInput(file.name, 100),
                  pdfBase64,
                }),
              },
              copy.govtBookPdfOfflineHint
            );
            if (result.ok && result.data?.text) {
              extracted = cleanBookRawText(result.data.text);
            } else if (result.error) {
              setLocalError(result.error);
            }
          }
        }

        if (extracted) {
          setPastedText(extracted);
          setFileName(sanitizeTextInput(file.name, 100));
          setSourceType("file");
        }
      } else {
        const rawText = await file.text();
        const cleaned = cleanBookRawText(rawText);
        if (!cleaned) {
          setLocalError(copy.unsafeInputWarning);
        } else {
          setPastedText(cleaned);
          setFileName(sanitizeTextInput(file.name, 100));
          setSourceType("file");
        }
      }
    } catch {
      setLocalError(copy.govtBookPdfOfflineHint);
    } finally {
      setIsExtractingFile(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessingBook || isExtractingFile) return;

    if (hasSuspiciousPayload(bookTitle) || hasSuspiciousPayload(pastedText)) {
      setLocalError(copy.unsafeInputWarning);
      return;
    }

    const cleanTitle = sanitizeTextInput(bookTitle, 120);
    const cleanBody = cleanBookRawText(pastedText);
    if (!cleanTitle || cleanBody.length < 25) {
      setLocalError(copy.unsafeInputWarning);
      return;
    }

    setLocalError(null);
    await onSubmitBook({
      title: cleanTitle,
      educationLevel: bookLevel,
      content: cleanBody,
      sourceType,
      fileName,
    });

    setBookTitle("");
    setPastedText("");
    setFileName(undefined);
    setSourceType("pasted");
  };

  return (
    <section
      id="govt-syllabus-section"
      aria-labelledby="govt-syllabus-heading"
      className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-3 max-w-2xl">
          <span className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
            <FileText className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h2
              id="govt-syllabus-heading"
              className="text-lg sm:text-xl font-bold text-[#0f2942]"
            >
              {copy.govtBookHeading}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {copy.govtBookSubheading}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggleUploader(!isUploaderOpen)}
          className={`min-h-[44px] px-4 py-2 rounded-xl font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
            isUploaderOpen
              ? "bg-slate-100 text-[#0f2942] border border-slate-300"
              : "bg-emerald-600 hover:bg-emerald-700 text-white"
          }`}
        >
          {isUploaderOpen ? (
            <>
              <X className="w-4 h-4" aria-hidden="true" />
              <span>{copy.closePreviewBtn}</span>
            </>
          ) : (
            <>
              <FileUp className="w-4 h-4" aria-hidden="true" />
              <span>{copy.govtBookOpenBtn}</span>
            </>
          )}
        </button>
      </div>

      {isUploaderOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl bg-slate-50 border border-slate-200 p-4 sm:p-5 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1">
              <label
                htmlFor="govt-book-title"
                className="block text-xs font-bold text-[#0f2942]"
              >
                {copy.govtBookTitleLabel} *
              </label>
              <input
                id="govt-book-title"
                type="text"
                required
                maxLength={120}
                value={bookTitle}
                onChange={(e) => setBookTitle(e.target.value)}
                placeholder={copy.govtBookTitlePlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="govt-book-level"
                className="block text-xs font-bold text-[#0f2942]"
              >
                {copy.levelAll}
              </label>
              <select
                id="govt-book-level"
                value={bookLevel}
                onChange={(e) =>
                  setBookLevel(
                    e.target.value as Exclude<EducationLevel, "all">
                  )
                }
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
              >
                {EDUCATION_LEVEL_OPTIONS.filter((l) => l.id !== "all").map(
                  (lvl) => (
                    <option key={lvl.id} value={lvl.id}>
                      {copy[lvl.copyKey]}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="govt-book-file"
              className="block text-xs font-bold text-[#0f2942]"
            >
              {copy.govtBookFileLabel}
            </label>
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                ref={fileInputRef}
                id="govt-book-file"
                type="file"
                accept=".pdf,.txt,.md,.csv,text/plain,application/pdf"
                onChange={(e) => void handleFileChange(e)}
                className="block w-full sm:w-auto text-xs text-slate-700 file:me-3 file:py-2 file:px-4 file:rounded-xl file:border file:border-slate-300 file:text-xs file:font-semibold file:bg-white file:text-[#0f2942] hover:file:border-emerald-600"
              />
              {isExtractingFile && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  <span>{copy.govtBookGeneratingBtn}</span>
                </span>
              )}
              {fileName && !isExtractingFile && (
                <span className="text-xs font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                  {fileName}
                </span>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="govt-book-text"
              className="block text-xs font-bold text-[#0f2942]"
            >
              {copy.govtBookPasteLabel} *
            </label>
            <textarea
              id="govt-book-text"
              required
              rows={5}
              maxLength={24000}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder={copy.govtBookPastePlaceholder}
              className="w-full p-3.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 leading-relaxed focus:outline-none focus:border-emerald-600"
            />
            <p className="text-[11px] text-slate-500 flex items-center justify-between gap-2">
              <span>{copy.govtBookOfflineNote}</span>
              <span className="font-mono tabular-nums">
                {pastedText.length}/24000
              </span>
            </p>
          </div>

          {(localError || bookError) && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs sm:text-sm text-rose-900"
            >
              {localError || bookError}
            </div>
          )}

          <button
            type="submit"
            disabled={isProcessingBook || isExtractingFile || !pastedText.trim()}
            className="w-full sm:w-auto min-h-[48px] px-5 py-2.5 rounded-xl bg-[#0f2942] hover:bg-slate-800 disabled:bg-slate-300 disabled:text-slate-600 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            {isProcessingBook ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>{copy.govtBookGeneratingBtn}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>{copy.govtBookGenerateBtn}</span>
              </>
            )}
          </button>
        </form>
      )}

      {uploadedBooks.length > 0 && (
        <div className="space-y-3 pt-1">
          <p className="text-xs font-bold text-slate-500">
            {copy.govtBookSavedListTitle} ({uploadedBooks.length})
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {uploadedBooks.map((book) => (
              <article
                key={book.id}
                className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-emerald-700">
                      {book.subjectTag} · {book.addedAt}
                    </p>
                    <button
                      type="button"
                      onClick={() => onDeleteBook(book.id)}
                      aria-label={copy.deleteCourseLabel}
                      className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-[#0f2942] leading-snug">
                    {book.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {book.content.slice(0, 140)}...
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/80">
                  <button
                    type="button"
                    onClick={() => onOpenBookCourse(book)}
                    className="flex-1 min-h-[42px] px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{copy.govtBookOpenCourseBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAskTutorAboutBook(book)}
                    className="flex-1 min-h-[42px] px-3 py-1.5 rounded-xl bg-[#0f2942] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <MessageSquareText
                      className="w-3.5 h-3.5"
                      aria-hidden="true"
                    />
                    <span>{copy.govtBookAskTutorBtn}</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
