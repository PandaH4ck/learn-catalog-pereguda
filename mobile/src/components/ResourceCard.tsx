import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Resource } from '../types';

type ResourceCardProps = {
  resource: Resource;
};

export default function ResourceCard(props: ResourceCardProps) {
  const [isFavorite, setIsFavorite] = useState<boolean>(false);

  function handleToggle() {
    setIsFavorite(previous => !previous);
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{props.resource.title}</Text>
      <Text style={styles.meta}>{props.resource.minutes} хв</Text>
      <Text style={isFavorite ? styles.statusActive : styles.statusIdle}>
        {isFavorite ? 'В обраному' : 'Не в обраному'}
      </Text>
      <Pressable
        onPress={handleToggle}
        style={styles.button}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>
          {isFavorite ? 'Прибрати з обраного' : 'Додати в обране'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 6,
  },
  meta: {
    fontSize: 16,
    color: '#475569',
  },
  statusIdle: {
    fontSize: 15,
    color: '#64748B',
    marginTop: 8,
  },
  statusActive: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0D9488',
    marginTop: 8,
  },
  button: {
    backgroundColor: '#0F4C81',
    padding: 12,
    minHeight: 48,
    marginTop: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
