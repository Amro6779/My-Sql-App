const mysql2 = require("mysql2");
const express = require("express");
const app = express();
const port = 3000;
app.use(express.json());

const connection = mysql2.createConnection({
  database: "retailstore",
  port: "3306",
  password: "",
  user: "root",
});

connection.connect((error) => {
  if (error) {
    console.log("failed to connect to dataBase ❌");
  } else {
    console.log("database connected successfully ✅");
  }
});

app.post("/DB/create-Suppliers-table", (req, res, next) => {
  const createSuppliersTable = `
    create Table Supplier(
    S_Id INT AUTO_INCREMENT PRIMARY KEY,
    S_Name TEXT,
    S_ContactNumber TEXT
    )
    `;

  connection.execute(createSuppliersTable, (error) => {
    if (error) {
      res.status(500).json({ message: "Failed to create Suppliers table ❌" });
    } else {
      res.status(201).json({ message: "Suppliers table created ✅" });
    }
  });
});

app.post("/DB/create-Products-table", (req, res, next) => {
  const createProductsTable = `
  create Table Product (
  P_Id INT AUTO_INCREMENT PRIMARY KEY,
  P_Name TEXT,
  P_Price DECIMAL,
  P_StockQuantity INT,
  SupplierId INT NOT NULL,
  FOREIGN KEY (SupplierId) REFERENCES Supplier(S_Id) ON DELETE CASCADE ON UPDATE CASCADE
  )
  `;

  connection.execute(createProductsTable, (error) => {
    if (error) {
      res.status(500).json({ message: "Failed to create Products table ❌" });
    } else {
      res.status(201).json({ message: "Products table created ✅" });
    }
  });
});

app.post("/DB/create-Sales-table", (req, res, next) => {
  const createSalesTable = `
    create Table Sale (
    SA_Id INT AUTO_INCREMENT PRIMARY KEY,
    ProductId INT NOT NULL,
    SA_QuantitySold INT,
    SA_SaleDate DATE,
    FOREIGN KEY (ProductId) REFERENCES Product(P_Id) ON DELETE CASCADE ON UPDATE CASCADE
    )
    `;

  connection.execute(createSalesTable, (error) => {
    if (error) {
      res.status(500).json({ message: "Failed to create Sales table ❌" });
    } else {
      res.status(201).json({ message: "Sales table created ✅" });
    }
  });
});

app.post("/DB/add-category", (req, res, next) => {
  const addColumnQuery = `
  ALTER TABLE product ADD category VARCHAR(200) NOT NULL
  `;

  connection.execute(addColumnQuery, (error) => {
    if (error) {
      res.status(500).json({ message: "Failed to add column ❌", error });
    } else {
      res.status(201).json({ message: "column added successfully ✅" });
    }
  });
});

app.delete("/DB/delete-category", (req, res, next) => {
  const deleteColumnQuery = `
  ALTER TABLE product DROP COLUMN category
  `;

  connection.execute(deleteColumnQuery, (error) => {
    if (error) {
      res.status(500).json({ message: "Failed to delete column ❌", error });
    } else {
      res.status(200).json({ message: "column deleted successfully ✅" });
    }
  });
});

app.post("/DB/modify-column", (req, res, next) => {
  const modifyQuery = `
  ALTER TABLE supplier MODIFY COLUMN S_ContactNumber VARCHAR(15)
  `;

  connection.execute(modifyQuery, (error) => {
    if (error) {
      res.status(500).json({ message: "Failed to modify column ❌", error });
    } else {
      res.status(200).json({ message: "column modified successfully ✅" });
    }
  });
});

app.post("/DB/add-constraint", (req, res, next) => {
  const constraintQuery = `
  ALTER TABLE product MODIFY COLUMN P_Name TEXT NOT NULL
  `;

  connection.execute(constraintQuery, (error) => {
    if (error) {
      res.status(500).json({ message: "Failed to add constraint ❌", error });
    } else {
      res.status(200).json({ message: "constraint added successfully ✅" });
    }
  });
});

app.post("/DB/add-supplier", (req, res, next) => {
  const { S_Name, S_ContactNumber } = req.body;

  if (!S_Name || !S_ContactNumber) {
    return res.status(404).json({ message: "missing name or contact number" });
  }

  const addSupplier = `
  INSERT INTO supplier (S_Name , S_ContactNumber) VALUES (?,?)
  `;

  connection.execute(addSupplier, [S_Name, S_ContactNumber], (error) => {
    if (error) {
      res.status(500).json({ message: "failed to add supplier ❌", error });
    } else {
      res.status(201).json({ message: " supplier added successfully" });
    }
  });
});

app.post("/DB/add-products", (req, res, next) => {
  const { SupplierId, P_Name, P_Price, P_StockQuantity } = req.body;

  const addProductsQuery = `
  INSERT INTO product (P_Name, P_Price, P_StockQuantity, SupplierId) VALUES (?,?,?,?)
  `;

  connection.execute(
    addProductsQuery,
    [P_Name, P_Price, P_StockQuantity, SupplierId],
    (error) => {
      if (error) {
        res.status(500).json({ message: "Failed to add products❌", error });
      } else {
        res.status(201).json({ message: "product added successfully ✅" });
      }
    }
  );
});

app.post("/DB/make-sale-record", (req, res, next) => {
  const { ProductId, SA_QuantitySold, SA_SaleDate } = req.body;

  const saleRecordQuery = `
  INSERT INTO Sale (ProductId , SA_QuantitySold , SA_SaleDate) VALUES (?,?,?) 
  `;

  connection.execute(
    saleRecordQuery,
    [ProductId, SA_QuantitySold, SA_SaleDate],
    (error) => {
      if (error) {
        res
          .status(500)
          .json({ message: "Failed to create sale record ❌", error });
      } else {
        res.status(201).json({ message: "sale record created ✅" });
      }
    }
  );
});

app.patch("/DB/update-product", (req, res, next) => {
  const { P_Id, P_Price } = req.body;

  const updateQuery = `
  UPDATE product SET P_Price = ? WHERE P_Id = ?
  `;

  connection.execute(updateQuery, [P_Price, P_Id], (error) => {
    if (error) {
      res.status(500).json({ message: "Failed to update the price ❌", error });
    } else {
      res.status(200).json({ message: "price updated ✅" });
    }
  });
});

app.delete("/DB/delete-product/:id", (req, res, next) => {
  const P_Id = req.params.id;

  const deleteProduct = `
  DELETE FROM product WHERE P_Id = ?
  `;

  connection.execute(deleteProduct, [P_Id], (error) => {
    if (error) {
      res.status(500).json({ message: "failed to delete product ❌", error });
    } else {
      res.status(200).json({ message: "product deleted ✅" });
    }
  });
});

app.post("/DB/total-quantity", (req, res, next) => {
  const query = `
    SELECT ProductId, SUM(SA_QuantitySold) AS TotalQuantitySold FROM Sale GROUP BY ProductId
  `;

  connection.execute(query, (error, data) => {
    if (error) {
      res.status(500).json({ message: "Failed to retrieve totals ❌", error });
    } else {
      res.status(200).json({ message: "Totals retrieved ✅", data: data });
    }
  });
});

app.get("/DB/highest-stock", (req, res) => {
  const query = `
    SELECT * FROM Product ORDER BY P_StockQuantity DESC LIMIT 1
  `;

  connection.execute(query, (error, results) => {
    if (error) {
      res.status(500).json({ message: "Failed to retrieve product ❌", error });
    } else {
      res
        .status(200)
        .json({ message: "Product retrieved ✅", data: results[0] });
    }
  });
});

app.get("/DB/find-supplier", (req, res) => {
  const query = `
    SELECT * FROM Supplier WHERE S_Name LIKE 'F%'
  `;

  connection.execute(query, (error, results) => {
    if (error) {
      res
        .status(500)
        .json({ message: "Failed to retrieve suppliers ❌", error });
    } else {
      res
        .status(200)
        .json({ message: "Suppliers retrieved ✅", data: results });
    }
  });
});

app.get("/DB/unsold-products", (req, res) => {
  const query = `
    SELECT Product.* FROM Product LEFT JOIN Sale ON Product.P_Id = Sale.ProductId WHERE Sale.ProductId IS NULL
  `;

  connection.execute(query, (error, results) => {
    if (error) {
      res
        .status(500)
        .json({ message: "Failed to retrieve unsold products ❌", error });
    } else {
      res
        .status(200)
        .json({ message: "Unsold products retrieved ✅", data: results });
    }
  });
});

app.get("/DB/sales-with-product-name", (req, res) => {
  const query = `
    SELECT Product.P_Name, Sale.SA_SaleDate FROM Sale JOIN Product ON Sale.ProductId = Product.P_Id
  `;

  connection.execute(query, (error, results) => {
    if (error) {
      res.status(500).json({ message: "Failed to retrieve sales ❌", error });
    } else {
      res.status(200).json({ message: "Sales retrieved ✅", data: results });
    }
  });
});

app.post("/DB/create-store-manager", (req, res) => {
  const createUser = `CREATE USER 'store_manager'@'localhost' IDENTIFIED BY '123456'`;
  const grantPermissions = `
    GRANT SELECT, INSERT, UPDATE ON retailstore.* TO 'store_manager'@'localhost'
  `;

  connection.execute(createUser, (error1) => {
    if (error1) {
      res.status(500).json({ message: "Failed to create user ❌", error: err1 });
    } else {
      connection.execute(grantPermissions, (error2) => {
        if (err2) {
          res.status(500).json({ message: "Failed to grant permissions ❌", error: error2 });
        } else {
          res.status(201).json({ message: "User created and permissions granted ✅" });
        }
      });
    }
  });
});


app.post("/DB/revoke-update", (req, res) => {
  const revokeUpdateQuery = `
    REVOKE UPDATE ON retailstore.* FROM 'store_manager'@'localhost'
  `;

  connection.execute(revokeUpdateQuery, (error) => {
    if (error) {
      res.status(500).json({ message: "Failed to revoke UPDATE permission ❌", error });
    } else {
      res.status(200).json({ message: "UPDATE permission revoked from store_manager ✅" });
    }
  });
});

app.post("/DB/grant-delete", (req, res) => {
  const grantDeleteQuery = `
    GRANT DELETE ON retailstore.Sale TO 'store_manager'@'localhost'
  `;

  connection.execute(grantDeleteQuery, (error) => {
    if (error) {
      res.status(500).json({ message: "Failed to grant DELETE permission ❌", error });
    } else {
      res.status(200).json({ message: "DELETE permission granted on Sale table ✅" });
    }
  });
});



app.get("/", (req, res) => res.json({ message: "hello world" }));
app.listen(port, () => console.log(`Example app listening on port ${port}!`));
