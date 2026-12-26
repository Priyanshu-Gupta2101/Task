import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DataTable, type Column } from "./DataTable";

interface Row {
  id: string;
  name: string;
  age: number;
}
const columns: Column<Row>[] = [
  { id: "name", header: "Name", sortable: true, cell: (r) => r.name },
  { id: "age", header: "Age", cell: (r) => r.age },
];
const rows: Row[] = [
  { id: "1", name: "Ada", age: 36 },
  { id: "2", name: "Grace", age: 45 },
];

describe("DataTable", () => {
  it("renders rows and cycles sort asc -> desc -> off", async () => {
    const onSortChange = vi.fn();
    const { rerender } = render(
      <DataTable
        caption="People"
        columns={columns}
        rows={rows}
        getRowId={(r) => r.id}
        onSortChange={onSortChange}
      />,
    );
    expect(screen.getAllByRole("row")).toHaveLength(3);
    expect(screen.getByRole("columnheader", { name: /name/i })).toHaveAttribute(
      "aria-sort",
      "none",
    );

    const sortButton = screen.getByRole("button", { name: /name/i });
    await userEvent.click(sortButton);
    expect(onSortChange).toHaveBeenLastCalledWith({ id: "name", desc: false });

    rerender(
      <DataTable
        caption="People"
        columns={columns}
        rows={rows}
        getRowId={(r) => r.id}
        sort={{ id: "name", desc: false }}
        onSortChange={onSortChange}
      />,
    );
    expect(screen.getByRole("columnheader", { name: /name/i })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
    await userEvent.click(sortButton);
    expect(onSortChange).toHaveBeenLastCalledWith({ id: "name", desc: true });
  });

  it("shows the empty state", () => {
    render(<DataTable caption="People" columns={columns} rows={[]} getRowId={(r) => r.id} />);
    expect(screen.getByText("No results")).toBeInTheDocument();
  });

  it("shows the error state with retry", async () => {
    const onRetry = vi.fn();
    render(
      <DataTable
        caption="People"
        columns={columns}
        rows={undefined}
        getRowId={(r) => r.id}
        error={new Error("Boom")}
        onRetry={onRetry}
      />,
    );
    const alert = screen.getByRole("alert");
    expect(within(alert).getByText("Boom")).toBeInTheDocument();
    await userEvent.click(within(alert).getByRole("button", { name: /try again/i }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("paginates", async () => {
    const onPageChange = vi.fn();
    render(
      <DataTable
        caption="People"
        columns={columns}
        rows={rows}
        getRowId={(r) => r.id}
        page={1}
        pageSize={2}
        total={5}
        onPageChange={onPageChange}
      />,
    );
    expect(screen.getByText("1 / 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});
