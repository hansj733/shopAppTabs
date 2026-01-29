import BottomGrocerySheet from '@/components/BottomGrocerySheet';
import { supabase } from '@/config/initSupabase';
import { useAuth } from '@/provider/AuthProvider';
import Ionicons from '@expo/vector-icons/Ionicons';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import React, { useEffect, useRef, useState } from 'react';
import {
  ListRenderItem,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

type GroceryItem = string;

const Page = () => {
  const [listItems, setListItems] = useState<any[]>([]);
  const { user } = useAuth();
  const [groceryOptions, setGroceryOptions] = useState<string[]>([
    'Banana',
    'Apple',
    'Oats',
    'Milk',
    'Eggs',
    'Bread',
    'Butter',
  ]);
  const sheetRef = useRef<BottomSheetModal>(null);

  const handleAddOption = (item: string) => {
    setGroceryOptions((prev) => (prev.includes(item) ? prev : [item, ...prev]));
  };

  const onAddItem = async (name: string, categoryId: number) => {
    console.log('categoryId:', categoryId);
    console.log('Item ADDED:', name);
    const result = await supabase
      .from('products')
      .insert([{ name, category: categoryId, user_id: user?.id }])
      .select();

    if (result.data) {
      console.log('RESULT', result.data);

      const category = listItems.find((category) => category.id === categoryId);
      if (category) {
        category.data.push(result.data[0]);
        setListItems((prev) => [...prev]);
      }
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      let { data: categories } = await supabase
        .from('categories')
        .select('id, category');
      const { data: products } = await supabase
        .from('products')
        .select()
        .eq('historic', false);
      const { data: historic } = await supabase
        .from('products')
        .select()
        .eq('historic', true);

      if (historic) {
        const combinedHistoric = [
          ...historic.map((item: any) => item.name),
          ...groceryOptions,
        ];
        const uniqueHistoric = [...new Set(combinedHistoric)];
        console.log('🚀 ~ fetchData ~ uniqueHistoric:', uniqueHistoric);
        setGroceryOptions(uniqueHistoric);
      }

      if (products) {
        const grouped: any = categories?.map((category: any) => {
          const items = products.filter(
            (product: any) => product.category === category.id
          );
          return { ...category, data: items };
        });
        console.log('🚀 ~ fetchData ~ grouped:', grouped);
        setListItems(grouped);
      }
    };
    fetchData();
  }, []);

  const renderGroceryRow: ListRenderItem<any> = ({ item: grocery }) => {
    const onSelect = async () => {
      console.log('UPDATE: ', grocery);

      await supabase
        .from('products')
        .update({ historic: true })
        .eq('id', grocery.id);

      const category = listItems.find(
        (category) => category.id === grocery.category
      );

      if (category) {
        category.data = category.data.filter(
          (item: any) => item.id !== grocery.id
        );
        setListItems((prev) => [...prev]);
      }
    };

    return (
      <View style={[styles.groceryRow, { backgroundColor: '#175238' }]}>
        <Text style={styles.groceryName}>{grocery.name}</Text>

        <TouchableOpacity
          onPress={onSelect}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} // ⭐ 실무 포인트
        >
          <Ionicons name="trash" size={24} color="#B0BEC5" />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => sheetRef.current?.present()}
        android_ripple={{ color: 'rgba(0,0,0,0.15)', borderless: false }}
        style={({ pressed }) => [
          styles.openButton,
          pressed && styles.openButtonPressed,
        ]}
      >
        <Text style={styles.openButtonText}>Open Bottom Sheet</Text>
      </Pressable>
      {listItems.length > 0 && (
        <SectionList
          stickySectionHeadersEnabled={false}
          renderSectionHeader={({ section: { category } }) => (
            <Text style={styles.sectionHeader}>{category}</Text>
          )}
          contentContainerStyle={{ paddingBottom: 150 }}
          sections={listItems}
          renderItem={renderGroceryRow}
        />
      )}

      <BottomGrocerySheet
        ref={sheetRef}
        groceryOptions={groceryOptions}
        onItemSelected={(item, category) => {
          onAddItem(item, category);
        }}
        onAddOption={handleAddOption}
      />
    </View>
  );
};

export default Page;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2a2a2a',
  },
  sectionHeader: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 16,
    marginTop: 20,
  },
  openButton: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    backgroundColor: '#4ade80',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    zIndex: 999, // ⭐ 추가
    elevation: 20, // ⭐ Android에서 터치 살리는 핵심
  },
  openButtonPressed: {
    transform: [{ scale: 0.96 }],
    opacity: 0.85,
  },
  openButtonText: {
    fontWeight: '600',
  },
  groceryRow: {
    flexDirection: 'row',
    backgroundColor: '#2b825b',
    padding: 10,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 4,
  },
  groceryName: {
    color: '#fff',
    fontSize: 20,
    flex: 1,
  },
});
