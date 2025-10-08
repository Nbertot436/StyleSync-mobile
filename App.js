import React, { useState } from "react";
import { View, Text, Button, Image, FlatList, TouchableOpacity } from "react-native";
import * as ImagePicker from "expo-image-picker";
import axios from "axios";

export default function App() {
  const [image, setImage] = useState(null);
  const [outfits, setOutfits] = useState([]);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      uploadImage(result.assets[0].uri);
    }
  };

  const uploadImage = async (uri) => {
    const formData = new FormData();
    formData.append("file", {
      uri,
      name: "photo.jpg",
      type: "image/jpeg"
    });

    try {
      const res = await axios.post("http://localhost:4000/api/analyze-image", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setOutfits(res.data.suggestedOutfits);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Button title="Pick an Image" onPress={pickImage} />
      {image && <Image source={{ uri: image }} style={{ width: 200, height: 200, marginTop: 10 }} />}
      <FlatList
        data={outfits}
        keyExtractor={(item) => item.name}
        renderItem={({ item }) => (
          <View style={{ marginTop: 15 }}>
            <Text style={{ fontWeight: "bold" }}>{item.name}</Text>
            {item.items.map((i) => (
              <Text key={i}>• {i}</Text>
            ))}
          </View>
        )}
      />
    </View>
  );
}
