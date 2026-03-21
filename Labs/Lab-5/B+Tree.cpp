#include <iostream>
using namespace std;

class BPlusNode {
public:
    int *keys;
    BPlusNode **children;
    BPlusNode *next;
    int t, n;
    bool leaf;

    BPlusNode(int t, bool leaf){
        this->t = t;
        this->leaf = leaf;
        this->n = 0;
        this->next = NULL;
        keys = new int[2*t-1];
        children = new BPlusNode*[2*t];
    }

    void splitChild(int i, BPlusNode *y){
        //1 - Step 3: Check if node is full
        //1 - Step 4: Move middle key to parent, redistribute keys
        BPlusNode *z = new BPlusNode(t, y->leaf);
        z->n = t - 1;
        
        for (int j = 0; j < t-1; j++){
            z->keys[j] = y->keys[j+t];
        }
        
        if (y->leaf){
            for (int j = 0; j < t; j++){
                z->children[j] = y->children[j+t];
            }
            z->next = y->next;
            y->next = z;
        }
        else{
            for (int j = 0; j < t; j++){
                z->children[j] = y->children[j+t];
            }
        }
        
        y->n = t - 1;
        
        for (int j = n; j >= i+1; j--){
            children[j+1] = children[j];
        }
        children[i+1] = z;
        
        for (int j = n-1; j >= i; j--){
            keys[j+1] = keys[j];
        }
        
        if (y->leaf){
            keys[i] = z->keys[0];
        }
        else{
            keys[i] = y->keys[t-1];
        }
        n++;
        
        cout << "\n[SPLIT] Promoted key: " << keys[i] << endl;
        cout << "  Left node keys: ";
        for (int k = 0; k < y->n; k++) cout << y->keys[k] << " ";
        cout << "\n  Right node keys: ";
        for (int k = 0; k < z->n; k++) cout << z->keys[k] << " ";
        cout << endl;
    }
    
    void insertNF(int k){
        //2 - Step 6: Insert key in sorted order in leaf
        //2 - Step 7: Find appropriate child for internal nodes
        //2 - Step 8: Recursively insert in child
        int i = n - 1;
        
        if (leaf){
            //2 - Step 6: Shift keys and insert in leaf node
            while (i >= 0 && keys[i] > k){
                keys[i+1] = keys[i];
                i--;
            }
            keys[i+1] = k;
            n++;
            cout << "Inserted " << k << " in leaf node" << endl;
        }
        else{
            //2 - Step 7: Find child to traverse
            while (i >= 0 && keys[i] > k){
                i--;
            }
            i++;
            
            //1 - Step 5: Check if child is full before recursion
            if (children[i]->n == 2*t - 1){
                splitChild(i, children[i]);
                if (keys[i] < k) i++;
            }
            //2 - Step 8: Recursively call insertion on child
            children[i]->insertNF(k);
        }
    }
    
    void insert(int k){
        //1 - Step 3: Check if root is full
        if (n == 2*t - 1) {
            //1 - Step 4: Create new root and split old root
            BPlusNode *s = new BPlusNode(t, false);
            s->children[0] = this;
            cout << "\n[ROOT SPLIT] Creating new root" << endl;
            s->splitChild(0, this);
            s->insertNF(k);
        }
        else insertNF(k);
    }
};

class BPlusTree{
public:
    BPlusNode *root;
    int t;
    
    BPlusTree(int t){
        root = NULL;
        this->t = t;
    }
    
    void insert(int k){
        //1 - Step 1: Check if root is NULL
        cout << "\nInserting " << k;
        if (root == NULL) {
            //1 - Step 1: Create root if empty
            root = new BPlusNode(t, true);
            root->keys[0] = k;
            root->n = 1;
            cout << "\nCreated root with key: " << k << endl;
        }
        else{
            //1 - Step 2: Traverse to find appropriate leaf
            root->insert(k);
        }
    }
    
    void printHierarchy(BPlusNode *x, int level){
        if (x == NULL) return;
        
        cout << "\nLevel " << level << ": ";
        for (int i = 0; i < x->n; i++){
            cout << x->keys[i] << " ";
        }
        cout << "(n=" << x->n << ")";
        
        if (!x->leaf){
            for (int i = 0; i <= x->n; i++){
                printHierarchy(x->children[i], level + 1);
            }
        }
    }
    
    void displayLeaves(){
        BPlusNode *current = root;
        
        if (current == NULL) return;
        
        while (!current->leaf){
            current = current->children[0];
        }
        
        cout << "Leaf nodes (linked): ";
        while (current != NULL){
            for (int i = 0; i < current->n; i++){
                cout << current->keys[i] << " ";
            }
            cout << "| ";
            current = current->next;
        }
        cout << endl;
    }
    
    void display(BPlusNode *x){
        int i;
        for (i = 0; i < x->n; i++){
            if (!x->leaf) display(x->children[i]);
            cout << x->keys[i] << " ";
        }
        if (!x->leaf){
            display(x->children[i]);
        }
    }
    
    void display(){
        if (root) display(root);
    }
};

int main(){
    BPlusTree btree(3);
    int keys[] = {10, 20, 5, 6, 12, 30, 7, 17};
    
    cout << "B+TREE INSERTION (t=3)" << endl;
    for (int i = 0; i < 8; i++){
        btree.insert(keys[i]);
    }
    
    cout << "\n\nFINAL HIERARCHICAL STRUCTURE" << endl;
    btree.printHierarchy(btree.root, 0);
    
    cout << "\n\nFINAL LEAFS" << endl;
    btree.displayLeaves();
    
    cout << "\nFINAL TRAVERSAL" << endl;
    cout << "Keys: ";
    btree.display();
    cout << "\n" << endl;
    
    return 0;
}