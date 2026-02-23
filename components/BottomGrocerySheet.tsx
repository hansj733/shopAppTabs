import { supabase } from '@/config/initSupabase';
import { buildEmbeddingQuery } from '@/utils/embeddings';
import { Ionicons } from '@expo/vector-icons';
import {
  BottomSheetFlatList,
  BottomSheetModal,
  BottomSheetTextInput,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import React, { forwardRef, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  ListRenderItem,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

type GroceryItem = string;

interface Props {
  groceryOptions: GroceryItem[];
  onItemSelected: (item: string, categoryId: number) => void;
  onAddOption: (item: string) => void;
}

const BottomGrocerySheet = forwardRef<BottomSheetModal, Props>(
  ({ groceryOptions, onItemSelected, onAddOption }, ref) => {
    const snapPoints = useMemo(() => ['14%', '70%'], []);
    const [searchItem, setSearchItem] = useState('');
    const [loadingItem, setLoadingItem] = useState<string | null>(null);
    const isSubmittingRef = useRef(false);

    const renderRecommendationRow: ListRenderItem<GroceryItem> = ({ item }) => {
      const isLoading = loadingItem === item;

      const onAddItem = async () => {
        if (isSubmittingRef.current) return;

        isSubmittingRef.current = true;
        setLoadingItem(item);
        console.log(item);

        try {
          const embeddingInput = buildEmbeddingQuery(item);
          console.log('🚀 ~ onAddItem ~ embeddingInput:', embeddingInput);

          const { data, error: embeddingError } =
            await supabase.functions.invoke('getEmbedding', {
              body: { input: embeddingInput },
            });

          const { data: documents, error: matchError } = await supabase.rpc(
            'match_category_v2',
            {
              query_embedding: data.embedding,
              match_threshold: 0.15,
              match_count: 3,
            }
          );
          console.log('BEST MATCH: ', documents);
          // console.log('error:', matchError);

          if (!groceryOptions.includes(item)) {
            onAddOption(item);
          }

          onItemSelected(item, documents[0].id);
          setSearchItem('');
          if (ref && typeof ref !== 'function') {
            ref.current?.close();
          }
        } catch (e) {
          console.error(e);
        } finally {
          isSubmittingRef.current = false;
          setLoadingItem(null);
        }
      };

      return (
        <TouchableOpacity
          style={[styles.groceryRow, isLoading && { opacity: 0.6 }]}
          onPress={onAddItem}
          activeOpacity={0.85}
        >
          <Text style={{ color: '#fff', fontSize: 20, flex: 1 }}>{item}</Text>
          {isLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Ionicons name="add-circle-outline" size={24} color="#fff" />
          )}
        </TouchableOpacity>
      );
    };

    return (
      <BottomSheetModal
        ref={ref}
        snapPoints={snapPoints}
        enablePanDownToClose={!loadingItem}
        backgroundStyle={styles.sheetBackground}
        handleIndicatorStyle={styles.handleIndicator}
      >
        <BottomSheetView style={styles.content}>
          <View style={styles.searchRow}>
            <BottomSheetTextInput
              style={styles.inputField}
              placeholder="I need..."
              placeholderTextColor={'#fff'}
              onChangeText={setSearchItem}
              defaultValue={searchItem}
              autoCorrect={false}
              autoComplete="off"
              textContentType="none"
              keyboardType="visible-password"
              multiline={false}
              spellCheck={false}
              importantForAutofill="no"
            />
          </View>
          <BottomSheetFlatList<GroceryItem>
            style={{ flex: 1 }}
            nestedScrollEnabled
            data={
              searchItem
                ? groceryOptions.includes(searchItem)
                  ? groceryOptions
                  : [searchItem, ...groceryOptions]
                : groceryOptions
            }
            keyExtractor={(item: GroceryItem) => item}
            renderItem={renderRecommendationRow}
            contentContainerStyle={{ paddingBottom: 40 }}
            keyboardShouldPersistTaps="handled"
          />
        </BottomSheetView>
      </BottomSheetModal>
    );
  }
);

export default BottomGrocerySheet;

const styles = StyleSheet.create({
  content: {
    flex: 1,
    padding: 16,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 10,
  },
  inputField: {
    flex: 1,
    marginVertical: 4,
    height: 50,
    borderWidth: 1,
    borderColor: '#2b825b',
    borderRadius: 4,
    padding: 10,
    color: '#fff',
    backgroundColor: '#363636',
    marginBottom: 20,
  },
  sheetBackground: {
    backgroundColor: '#151515',
  },
  handleIndicator: {
    backgroundColor: 'white',
  },
  groceryRow: {
    flexDirection: 'row',
    backgroundColor: '#2b825b',
    padding: 10,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 4,
  },
});
