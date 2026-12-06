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
