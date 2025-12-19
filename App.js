import { Text, View, ScrollView, Alert } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Header } from "./components/Header/Header";
import { useEffect, useState, useRef } from "react";
import { CardTodo } from "./components/CardTodo/CardTodo";
import { s } from "./App.style";
import { TabBottomMenu } from "./components/TabBottomMenu/TabBottomMenu";
import { ButtonAdd } from "./components/ButtonAdd/ButtonAdd";
import Dialog from "react-native-dialog";
import uuid from "react-native-uuid";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function App() {
  const [todoList, setTodoList] = useState([]);
  const [selectedTabName, setSelectedTabName] = useState("all");
  const [isAddDialogDisplayed, setIsAddDialogDisplayed] = useState(false);
  const [inputValue, setInputValue] = useState("");

  const scrollRef = useRef(null);

  // ------------------------------------
  // LOAD from storage on app start
  // ------------------------------------
  useEffect(() => {
    async function loadTodos() {
      try {
        const saved = await AsyncStorage.getItem("@todoList");
        const parsed = saved ? JSON.parse(saved) : [];
        setTodoList(Array.isArray(parsed) ? parsed : []);
      } catch {
        alert("Error loading todo list");
        setTodoList([]);
      }
    }

    loadTodos();
  }, []);

  // ------------------------------------
  // SAVE automatically on any change
  // ------------------------------------
  useEffect(() => {
    AsyncStorage.setItem("@todoList", JSON.stringify(todoList)).catch(() => {
      alert("Error saving todo list");
    });
  }, [todoList]);

  // ------------------------------------
  // FILTERING
  // ------------------------------------
  function getFilteredTodos() {
    switch (selectedTabName) {
      case "inProgress":
        return todoList.filter((t) => !t.isCompleted);
      case "done":
        return todoList.filter((t) => t.isCompleted);
      default:
        return todoList;
    }
  }

  // ------------------------------------
  // DELETE TODO
  // ------------------------------------
  function deleteTodo(todoToDelete) {
    Alert.alert("Delete todo", "Are you sure?", [
      {
        text: "Delete",
        style: "destructive",
        onPress: () =>
          setTodoList(todoList.filter((t) => t.id !== todoToDelete.id)),
      },
      { text: "Cancel", style: "cancel" },
    ]);
  }

  // ------------------------------------
  // TOGGLE COMPLETED
  // ------------------------------------
  function updateTodo(todo) {
    setTodoList(
      todoList.map((t) =>
        t.id === todo.id ? { ...t, isCompleted: !t.isCompleted } : t
      )
    );
  }

  // ------------------------------------
  // ADD TODO + auto scroll to end
  // ------------------------------------
  function addTodo() {
    const newTodo = {
      id: uuid.v4(),
      title: inputValue,
      isCompleted: false,
    };

    setTodoList((prev) => [...prev, newTodo]);
    setInputValue("");
    setIsAddDialogDisplayed(false);
  }

  // Scroll automatically when content expands
  function handleContentSizeChange() {
    scrollRef.current?.scrollToEnd({ animated: true });
  }

  // ------------------------------------
  // RENDER TODOS
  // ------------------------------------
  function renderTodoList() {
    return getFilteredTodos().map((todo) => (
      <View key={todo.id} style={s.cardItem}>
        <CardTodo todo={todo} onPress={updateTodo} onLongPress={deleteTodo} />
      </View>
    ));
  }

  // ------------------------------------
  // ADD TODO POPUP
  // ------------------------------------
  function renderAddDialog() {
    return (
      <Dialog.Container
        visible={isAddDialogDisplayed}
        onBackdropPress={() => setIsAddDialogDisplayed(false)}
      >
        <Dialog.Title>Add todo</Dialog.Title>
        <Dialog.Description>Choose a name for the todo</Dialog.Description>

        <Dialog.Input
          onChangeText={setInputValue}
          value={inputValue}
          placeholder="Ex: Go to the dentist"
        />

        <Dialog.Button
          label="Cancel"
          color="grey"
          onPress={() => setIsAddDialogDisplayed(false)}
        />

        <Dialog.Button
          label="Save"
          disabled={inputValue.trim().length === 0}
          onPress={addTodo}
        />
      </Dialog.Container>
    );
  }

  // ------------------------------------
  // MAIN
  // ------------------------------------
  return (
    <>
      <SafeAreaProvider>
        <SafeAreaView style={s.app}>
          <View style={s.header}>
            <Header />
          </View>

          <View style={s.body}>
            <ScrollView
              ref={scrollRef}
              onContentSizeChange={handleContentSizeChange}
            >
              {renderTodoList()}
            </ScrollView>
          </View>

          <ButtonAdd onPress={() => setIsAddDialogDisplayed(true)} />
        </SafeAreaView>
      </SafeAreaProvider>

      <View style={s.footer}>
        <TabBottomMenu
          todoList={todoList}
          selectedTabName={selectedTabName}
          onPress={setSelectedTabName}
        />
      </View>

      {renderAddDialog()}
    </>
  );
}
