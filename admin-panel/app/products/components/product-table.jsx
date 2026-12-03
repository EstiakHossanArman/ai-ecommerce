"use client";

export default function ProductTable({ rows, onEdit, onDelete }) {
  return (
    <div className="adm-table">
      <table>
        <thead>
          <tr>
            <th>Product</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows.map((product) => (
              <tr key={product.id}>
                <td>
                  {product.icon || "📦"} {product.name}
                </td>
                <td>{product.category}</td>
                <td>৳{Number(product.price).toLocaleString("en-BD")}</td>
                <td>{product.stock}</td>
                <td>
                  <span
                    className={`adm-chip ${Number(product.stock) < 5 ? "warn" : "ok"}`}
                  >
                    {Number(product.stock) < 5 ? "Low stock" : "Active"}
                  </span>
                </td>
                <td>
                  <button
                    className="adm-btn outline small"
                    onClick={() => onEdit(product)}
                  >
                    Edit
                  </button>{" "}
                  <button
                    className="adm-btn danger small"
                    onClick={() => onDelete(product)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6">
                <div className="adm-empty">No products found.</div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
