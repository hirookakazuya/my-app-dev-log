"use client";

// React本体とフック（状態管理や副作用用）をインポート
import React, { useState, useRef, useEffect } from 'react';
// CSSモジュールを読み込む（classNameでstyleを適用）
// @ts-ignore - CSS module types may not be declared in this project config
import styles from './page.module.css';

// メモの型定義（TypeScriptならでは）
interface MemoEntry {
  id: string;   // 一意なID（今回はDate.now()の文字列）
  text: string; // メモ本文
}

// Reactコンポーネント（プレーンな関数形式）
export default function MemoApp() {
  // -----------------------------
  // Reactの状態管理hooks
  // -----------------------------
  // entries: メモ一覧。setEntriesで内容を変更できる
  const [entries, setEntries] = useState<MemoEntry[]>([]); // useStateは「今の値」と「更新関数」のタプルを返す
  // inputText: テキストエリアの入力値
  const [inputText, setInputText] = useState('');
  // showAllEntries: アーカイブを全て表示するかどうか
  const [showAllEntries, setShowAllEntries] = useState(false);
  // 編集中のメモIDとテキスト
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  // useRef: DOMにはたらきかける時などに使う。displayAreaRef.currentでdiv要素にアクセスできる。
  const displayAreaRef = useRef<HTMLDivElement>(null);

  // 定数。最近の履歴の最大表示数
  const RECENT_LIMIT = 4;

  // -----------------------------
  // useEffect: 副作用発生時の処理
  // entriesが変わる→最新スクロール位置に自動で移動する
  useEffect(() => {
    if (displayAreaRef.current) {
      // スクロールを一番下まで移動
      displayAreaRef.current.scrollTop = displayAreaRef.current.scrollHeight;
    }
  }, [entries]); // ←この配列が変化するたび実行

  // -----------------------------
  // イベントハンドラ系
  // -----------------------------
  // 入力値を配列に追加
  const handleSubmit = () => {
    // .trim()で前後空白除去
    if (inputText.trim()) {
      // 新しいメモを作成
      const newEntry: MemoEntry = {
        id: Date.now().toString(), // 時刻の文字列をIDに
        text: inputText
      };
      // ...entries で既存要素を展開→新要素を追加して新配列を作る（React流のイミュータブルデータ管理）
      setEntries([...entries, newEntry]);
      setInputText(''); // 入力欄クリア
    }
  };

  // Ctrl+Enter/Cmd+Enterで保存するためのキーハンドラ
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault(); // textareaの改行動作を止める
      handleSubmit();
    }
  };

  // 削除ボタン押下で、該当ID以外だけ抽出してsetEntries実行
  const handleDelete = (id: string) => {
    setEntries(entries.filter((entry) => entry.id !== id)); // === より !== の方がわかりやすい
  };

  // 編集開始
  const handleEdit = (id: string, text: string) => {
    setEditingId(id);
    setEditingText(text);
  };

  // 編集保存
  const handleSaveEdit = () => {
    if (editingId && editingText.trim()) {
      setEntries(entries.map(entry => 
        entry.id === editingId ? { ...entry, text: editingText } : entry
      ));
      setEditingId(null);
      setEditingText('');
    }
  };

  // 編集キャンセル
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingText('');
  };

  // -----------------------------
  // 表示内容の計算（JSのロジックで画面に反映）
  // -----------------------------
  const recentEntries = entries.slice(-RECENT_LIMIT); // slice(-N)で後ろからN件
  const archivedCount = Math.max(0, entries.length - RECENT_LIMIT);
  const displayEntries = showAllEntries ? entries : recentEntries; // フラグによる分岐表示

  // -----------------------------
  // ReactのJSXでUIを組む
  // return以降が画面（仮想DOM）を定義している場所
  // -----------------------------
  return (
    // 外枠div。classNameはCSSモジュールのスタイル指定
    <div className={styles.container}>
      {/* ---- ヘッダー部分 ---- */}
      <div className={styles.header}>
        <h1 className={styles.title}>Quick Memo</h1>
        <p className={styles.subtitle}>
          Capture thoughts instantly. No organization needed.
        </p>
        {/* メモアーカイブ切り替えボタン（フラグ反転で表示切り替え） */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', width: '100%' }}>
          {showAllEntries ? (
            <button
              onClick={() => setShowAllEntries(false)} // ボタン押下でフラグ更新(再レンダリング)
              className={styles.backButton}
              onMouseEnter={e => (e.currentTarget.style.color = '#1e40af')}
              onMouseLeave={e => (e.currentTarget.style.color = '#2563eb')}
              style={{ marginLeft: 'auto' }}
            >
              Back to Recent
            </button>
          ) : (
            entries.length > 0 && (
              <button
                onClick={() => setShowAllEntries(true)} // こちらで全件表示
                className={styles.archiveButton}
                onMouseEnter={e => {
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                  e.currentTarget.style.color = '#111827';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = '#4b5563';
                }}
                style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}
              >
                <svg className={styles.icon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
                {`show all entry (${entries.length})`}
              </button>
            )
          )}
        </div>
      </div>

      {/* ---- メイン表示部分（一覧＆入力） ---- */}
      <div className={styles.mainContent}>
        {/* ---- メモ一覧エリア ---- */}
        <div className={styles.entriesContainer} ref={displayAreaRef}>
          {/* 最近のみ表示ラベル（条件分岐もJS風に書ける） */}
          {/*{!showAllEntries && entries.length > 0 && (
            <h2 className={styles.sectionTitle}>RECENT</h2>
          )}*/}
          {/* メモなし状態の分岐 */}
          {displayEntries.length === 0 ? (
            <div className={styles.emptyState}>
              <svg className={styles.emptyIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
              <p className={styles.emptyText}>No entries yet. Start writing below!</p>
            </div>
          ) : (
            // 配列にmapするときはkey指定必須（Reactの仮想DOM最適化のため）
            displayEntries.map((entry, index) => {
              const isOld = !showAllEntries
                ? false
                : index < (displayEntries.length - RECENT_LIMIT);
              const isEditing = editingId === entry.id;
              return (
                <div key={entry.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', width: '100%' }}>
                  <div 
                    className={`${styles.entryCard} ${isOld ? styles.entryCardOld : styles.entryCardRecent}`}
                    style={{ flex: 1 }}
                  >
                    <div className={styles.entryHeader}>
                      {isEditing ? (
                        <textarea
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          className={styles.textarea}
                          rows={3}
                          autoFocus
                          style={{ width: '100%', minHeight: '60px', border: '1px solid #bfdbfe', borderRadius: '0.25rem', padding: '0.5rem' }}
                        />
                      ) : (
                        <p className={styles.entryText}>
                          {entry.text}
                        </p>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    {isEditing ? (
                      <>
                        <button
                          onClick={handleSaveEdit}
                          className={styles.editButton}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#bfdbfe';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                          }}
                        >
                          Save
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className={styles.editButton}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#fef2f2';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                          }}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleEdit(entry.id, entry.text)}
                          className={styles.editButton}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#f0f9ff';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                          }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(entry.id)}
                          className={styles.deleteButton}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#fee2e2';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                          }}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* アーカイブ件数表示ラベル（最近のみ時） */}
        {/*{archivedCount > 0 && !showAllEntries && (
          <div className={styles.archiveIndicator}>
            <p className={styles.archiveIndicatorText}>
              {archivedCount} older {archivedCount === 1 ? 'entry' : 'entries'} archived
            </p>
          </div>
        )}

        {/* ---- 入力欄&操作 ---- */}
        <div className={styles.inputRow}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', width: '100%' }}>
            <div className={styles.inputCard} style={{ flex: 1 }}>
              {/* textareaはReactの「制御コンポーネント」なのでvalue/onChangeで状態と同期している */}
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)} // 入力するたびinputTextが更新されUIも再描画
                onKeyDown={handleKeyDown}
                placeholder="What's on your mind?"
                className={styles.textarea}
                rows={3}
                autoFocus
              />
              <div className={styles.inputFooter}>
                <span className={styles.hint}>
                  Cmd/Ctrl + Enter to save {/* 保存ショートカット説明 */}
                </span>
              </div>
            </div>
            <button
              onClick={handleSubmit} // 入力内容をentriesに追加&クリア
              className={styles.saveButton}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#bfdbfe'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}