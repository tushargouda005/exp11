import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  Button,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import axios from 'axios';


type Post = {
  id: number;
  title: string;
  body: string;
  userId: number;
};

export default function App() {
  const [data, setData] = useState<Post[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [title, setTitle] = useState<string>('');
  const [body, setBody] = useState<string>('');
  const [editId, setEditId] = useState<number | null>(null);

  // ✅ Fetch posts
  useEffect(() => {
    axios
      .get<Post[]>('https://jsonplaceholder.typicode.com/posts')
      .then(res => {
        setData(res.data.slice(0, 10)); // Limit to 10 posts
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        Alert.alert('Error', 'Failed to load posts.');
        setLoading(false);
      });
  }, []);

  // ✅ Add or Update post
  const handleSubmit = () => {
    if (!title.trim() || !body.trim()) {
      Alert.alert('Validation', 'Please fill in both title and body.');
      return;
    }

    const payload = { title, body, userId: 1 };

    if (editId !== null) {
      axios
        .put<Post>(`https://jsonplaceholder.typicode.com/posts/${editId}`, payload)
        .then(res => {
          setData(prev =>
            prev.map(item => (item.id === editId ? res.data : item))
          );
          Alert.alert('Updated', 'Post updated successfully!');
          resetForm();
        })
        .catch(err => {
          console.error(err);
          Alert.alert('Error', 'Failed to update post.');
        });
    } else {
      axios
        .post<Post>('https://jsonplaceholder.typicode.com/posts', payload)
        .then(res => {
          setData([res.data, ...data]);
          Alert.alert('Success', 'Post added successfully!');
          resetForm();
        })
        .catch(err => {
          console.error(err);
          Alert.alert('Error', 'Failed to add post.');
        });
    }
  };

  // ✅ Delete post
  const deletePost = (id: number) => {
    axios
      .delete(`https://jsonplaceholder.typicode.com/posts/${id}`)
      .then(() => {
        setData(data.filter(item => item.id !== id));
        Alert.alert('Deleted', 'Post deleted successfully!');
      })
      .catch(err => {
        console.error(err);
        Alert.alert('Error', 'Failed to delete post.');
      });
  };

  // ✅ Edit post
  const startEditing = (item: Post) => {
    setTitle(item.title);
    setBody(item.body);
    setEditId(item.id);
  };

  // ✅ Reset form
  const resetForm = () => {
    setTitle('');
    setBody('');
    setEditId(null);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>📝 User Input REST API Example</Text>

      {/* Input Fields */}
      <TextInput
        placeholder="Enter post title"
        value={title}
        onChangeText={setTitle}
        style={styles.input}
      />
      <TextInput
        placeholder="Enter post body"
        value={body}
        onChangeText={setBody}
        style={[styles.input, { height: 80 }]}
        multiline
      />

      {/* Action Buttons */}
      <View style={styles.buttonRow}>
        <Button
          title={editId ? 'Update Post' : 'Add Post'}
          onPress={handleSubmit}
          color={editId ? 'orange' : '#007AFF'}
        />
        {editId !== null && (
          <Button title="Cancel" onPress={resetForm} color="gray" />
        )}
      </View>

      {/* Loading or List */}
      {loading ? (
        <ActivityIndicator size="large" color="#0000ff" style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.body}>{item.body}</Text>

              <View style={styles.actions}>
                <Button title="Edit" onPress={() => startEditing(item)} color="orange" />
                <Button title="Delete" onPress={() => deletePost(item.id)} color="red" />
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

// ✅ Styles
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 6,
    padding: 10,
    marginBottom: 10,
    fontSize: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
  },
  card: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#eee',
  },
  title: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  body: { fontSize: 14, color: '#555', marginVertical: 5 },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
  },
});