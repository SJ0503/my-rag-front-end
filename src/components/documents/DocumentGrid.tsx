
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
} from "react-native";

import { COLORS } from "@/constants/colors";
import type { MyDocument } from "@/services/documentApi";
import type { DocumentGroup } from "@/services/documentGroupApi";
import { styles } from "@/styles/documents.styles";

import DocumentCard from "./DocumentCard";

type DocumentGridProps = {
  documents: MyDocument[];
  groups: DocumentGroup[];
  tileWidth: number;
  isUploading: boolean;
  onAddDocument: () => void;
  onOpenDocument: (document: MyDocument) => void;
  onMoreDocument: (document: MyDocument) => void;
};

export default function DocumentGrid({
  documents,
  groups,
  tileWidth,
  isUploading,
  onAddDocument,
  onOpenDocument,
  onMoreDocument,
}: DocumentGridProps) {
  return (
    <View style={styles.grid}>
      {/* 첫 번째 카드는 항상 새 문서 추가 */}
      <View style={[styles.tileColumn, { width: tileWidth }]}>
        <Pressable
          style={[styles.tileCard, styles.addTileCard]}
          onPress={onAddDocument}
          disabled={isUploading}
          accessibilityRole="button"
          accessibilityLabel="새 문서 추가"
        >
          {isUploading ? (
            <ActivityIndicator color={COLORS.slate} />
          ) : (
            <View style={styles.addIconCircle}>
              <Text style={styles.addIcon}>+</Text>
            </View>
          )}

          <Text style={styles.addText}>
            {isUploading ? "업로드 중" : "새 문서 추가"}
          </Text>
        </Pressable>

        <View style={styles.tileMeta} />
      </View>

      {/* 사용자 문서 목록 */}
      {documents.map(document => (
        <DocumentCard
          key={document.document_id}
          document={document}
          groups={groups}
          width={tileWidth}
          onOpen={onOpenDocument}
          onMore={onMoreDocument}
        />
      ))}
    </View>
  );
}
