import React, { useEffect } from "react";
import { loadMessages, locale } from "devextreme/localization";
import "../pages/CustomerList.css";
import DataGrid, {
  Column,
  Editing,
  Paging,
  GroupPanel,
  SearchPanel,
  HeaderFilter,
  Popup,
  Form
} from "devextreme-react/data-grid";
import "devextreme/dist/css/dx.light.css";

const MasterGrid = ({ 
  data, 
  columns, 
  title, 
  onSave, 
  onDelete, 
  children,
  className,
  
  // --- RBAC: Accept the permissions as props (default to true so other pages don't break) ---
  allowUpdating = true,
  allowDeleting = true
}) => {

  // Logic to handle the Group Panel Title dynamically
  useEffect(() => {
    if (title) {
      loadMessages({
        en: {
          "dxDataGrid-groupPanelEmptyText": title, 
        },
      });
      locale("en");
    }
  }, [title]);

  // Logic for Serial Number (S.No.)
  const renderSerialNo = (cellData) => {
    return cellData.rowIndex + 1;
  };

  return (
    <div className={`card shadow-sm p-3 customer-grid ${className || ""}`}>
      <DataGrid
        dataSource={data}
        keyExpr="id"
        showBorders={true}
        columnAutoWidth={true}
        focusedRowEnabled={true}
        onRowUpdating={onSave}
        onRowRemoving={onDelete}
      >
        <GroupPanel visible={true} />
        <SearchPanel visible={true} highlightSearchText={true} />
        <HeaderFilter visible={true} />
        <Paging defaultPageSize={10} />

        {/* 1. DYNAMIC SERIAL NUMBER COLUMN (Replaces ID) */}
        <Column 
            caption="S.No." 
            width={70} 
            allowEditing={false} 
            cellRender={renderSerialNo} 
            fixed={true}
        />

        {/* 2. DYNAMIC COLUMNS PASSED FROM PARENT */}
        {columns.map((col, index) => (
            <Column key={index} {...col}>
                {/* Render children like Lookup or RequiredRule if they exist */}
                {col.children}
            </Column>
        ))}

        {/* 3. REUSABLE EDITING POPUP */}
        {/* --- RBAC CHANGE 2: Pass the dynamic props instead of hardcoding 'true' --- */}
        <Editing 
            mode="popup" 
            allowUpdating={allowUpdating} 
            allowDeleting={allowDeleting} 
            useIcons={true}
        >
            <Popup title={`Edit ${title}`} showTitle={true} width={700} height={525} />
            <Form>
                {children} 
            </Form>
        </Editing>
      </DataGrid>
    </div>
  );
};

export default MasterGrid;