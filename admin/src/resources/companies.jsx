import {
    List,
    Datagrid,
    TextField,
    DateField,
    BooleanField,
    Edit,
    SimpleForm,
    TextInput,
    Create,
    useRefresh,
    useNotify,
    FunctionField,
    TopToolbar,
    FilterButton,
    CreateButton,
    ExportButton,
    SelectInput
} from 'react-admin';
import { Chip, Button, Box } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { companyActions } from '../providers/dataProvider';

// Custom Approval Status Field
const ApprovalStatusField = ({ record }) => {
    if (!record) return null;
    return record.is_approved ? (
        <Chip label="Approved" color="success" size="small" />
    ) : (
        <Chip label="Pending" color="warning" size="small" />
    );
};

// Approve/Reject Action Buttons
const ApprovalActions = ({ record }) => {
    const refresh = useRefresh();
    const notify = useNotify();

    if (!record || record.is_approved) return null;

    const handleApprove = async (e) => {
        e.stopPropagation();
        try {
            await companyActions.approve(record.id);
            notify('Company approved successfully', { type: 'success' });
            refresh();
        } catch (error) {
            notify('Failed to approve company', { type: 'error' });
        }
    };

    const handleReject = async (e) => {
        e.stopPropagation();
        if (window.confirm('Are you sure you want to reject this company? This will delete the company and its owner account.')) {
            try {
                await companyActions.reject(record.id);
                notify('Company rejected and removed', { type: 'info' });
                refresh();
            } catch (error) {
                notify('Failed to reject company', { type: 'error' });
            }
        }
    };

    return (
        <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
                size="small"
                variant="contained"
                color="success"
                startIcon={<CheckIcon />}
                onClick={handleApprove}
            >
                Approve
            </Button>
            <Button
                size="small"
                variant="outlined"
                color="error"
                startIcon={<CloseIcon />}
                onClick={handleReject}
            >
                Reject
            </Button>
        </Box>
    );
};

const CompanyListActions = () => (
    <TopToolbar>
        <FilterButton />
        <CreateButton />
        <ExportButton />
    </TopToolbar>
);

const companyFilters = [
    <SelectInput
        source="is_approved"
        label="Status"
        choices={[
            { id: 'true', name: 'Approved' },
            { id: 'false', name: 'Pending' },
        ]}
        alwaysOn
    />,
    <TextInput source="search" label="Search" alwaysOn />,
];

export const CompanyList = () => (
    <List filters={companyFilters} actions={<CompanyListActions />}>
        <Datagrid rowClick="edit">
            <TextField source="id" />
            <TextField source="name" />
            <TextField source="industry" />
            <TextField source="location" />
            <TextField source="size" />
            <FunctionField
                label="Status"
                render={record => <ApprovalStatusField record={record} />}
            />
            <DateField source="created_at" />
            <FunctionField
                label="Actions"
                render={record => <ApprovalActions record={record} />}
            />
        </Datagrid>
    </List>
);

export const CompanyEdit = () => (
    <Edit>
        <SimpleForm>
            <TextInput source="name" fullWidth />
            <TextInput source="description" multiline rows={3} fullWidth />
            <TextInput source="website" />
            <TextInput source="location" />
            <TextInput source="industry" />
            <TextInput source="size" helperText="e.g., 1-50, 51-200, 201-500" />
        </SimpleForm>
    </Edit>
);

export const CompanyCreate = () => (
    <Create>
        <SimpleForm>
            <TextInput source="name" fullWidth required />
            <TextInput source="description" multiline rows={3} fullWidth />
            <TextInput source="website" />
            <TextInput source="location" />
            <TextInput source="industry" />
            <TextInput source="size" />
        </SimpleForm>
    </Create>
);
