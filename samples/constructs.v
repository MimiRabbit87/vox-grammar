using Code;

/- Grammar coverage: constructs the standard library does not exercise. -/

abstract class Shape {
    public abstract int area();
    public abstract string name();

    public string describe() {
        return self.name() + " (" + string(self.area()) + ")";
    }
}

class Circle(Shape) {
    public double radius = 1.0;

    self _init_(double radius) {
        self.radius = radius;
    }

    public override int area() {
        return int(3.14 * self.radius);
    }

    public override string name() {
        return "circle";
    }
}

CanAppend class Paintable {
    public int strokes = 0;
}

Append class Paintable {
    public void paint(int strokes) {
        self.strokes += strokes;
        other.strokes += 1;
    }
}

template <typename T>
class Box {
    public T value;
    public weak Shape owner = null;

    public T get() {
        return self.value;
    }
}

void logAll(*string texts, *, string sep = " ") {
}

void swap(ref int a, ref int b) {
    int t = a;
    a = b;
    b = t;
}

void sample() {
    Box<int> box = new Box<int>();
    box.value = 3;
    Debug.log(string(box.get()));
    logAll("a", "b", sep = "-");
    int x = 1;
    int y = 2;
    swap(ref x, ref y);
    List<string> rows = [];
    rows.add("r");
    foreach (string row; row in rows) {
        Debug.log(row + string(x));
    }
    int n = 0;
    while (n < 2) {
        n += 1;
    }
    Circle c = new Circle(2.0);
    Debug.log(c.name() + ": " + string(c.area()));
    Paintable p = new Paintable();
    p.paint(2);
}

/- Vox 2.2.0 - 2.4.1 -/

private class Helper {
    public int value = 1;
}

private namespace detail {
    int helper() { return 5; }
}

from Code.time using now, sleep;
from Code.random using (Random, shuffle);
from Code.time using *;

CanAppend class Player {
    friend hp;
    friend mp : write;
    friend * : read;
    private int hp = 100;
    private int mp = 50;
}

int rawCount = 0;
int count : read { return rawCount; }, write { rawCount = value; } = 0;
string text : read, write;

class Inline {
    public int add(int x) return x + 1;
    public string name() const return "C()";
}

async void runLater() {
    await work();
}

void newSyntax() {
    tuple[int, string] pair;
    int[] xs = [1, 2];
    delete xs;
    List<int> evens = [x * 2; int x in range(10) when x % 2 == 0 while x < 5];
    List<int> shared = [x; (int x, y; x in range(3), y in range(3)) when x == y];
    List<string> names = [
        name;
        int i in range(9),
        string name = "rock" + i + ".png",
        int odd = i % 2
        ; when odd == 1
    ];
    List<void(int)> callbacks;
    callbacks.add(void(int x) => ref { });
    callbacks.add((int x) => ref { });
    callbacks.add(int(int x) => x + 1);
    callbacks.add(() => { });
    Box<int> empty = new Box<>();
    Box<int> inferred = new Box();
}
