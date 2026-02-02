import React from "react";
import { Formik, Form, FormikHelpers } from "formik";
import * as Yup from "yup";
import { Input, TextArea, Select, Button, Modal } from "@/shared/components";
import { Task, CreateTaskPayload, TaskStatus } from "../task.types";
import { TASK_STATUS_OPTIONS } from "@/shared/constants";
import { format } from "date-fns";

// Validation schema for task form
const taskSchema = Yup.object().shape({
  title: Yup.string()
    .min(1, "Title is required")
    .max(100, "Title must be less than 100 characters")
    .required("Title is required"),
  description: Yup.string().max(500, "Description must be less than 500 characters"),
  status: Yup.string()
    .oneOf(["pending", "in-progress", "done"], "Invalid status")
    .required("Status is required"),
  dueDate: Yup.string().required("Due date is required"),
});

interface TaskFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: CreateTaskPayload) => Promise<void>;
  task?: Task | null;
}

export const TaskForm: React.FC<TaskFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  task,
}) => {
  const isEditing = !!task;

  const initialValues: CreateTaskPayload = {
    title: task?.title || "",
    description: task?.description || "",
    status: task?.status || "pending",
    dueDate: task?.dueDate
      ? format(new Date(task.dueDate), "yyyy-MM-dd")
      : format(new Date(), "yyyy-MM-dd"),
  };

  const handleSubmit = async (
    values: CreateTaskPayload,
    { setSubmitting, resetForm }: FormikHelpers<CreateTaskPayload>
  ) => {
    try {
      await onSubmit(values);
      resetForm();
      onClose();
    } catch (error) {
      console.error("Task submission failed:", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Task" : "Create New Task"}
      description={
        isEditing
          ? "Update the task details below"
          : "Fill in the details for your new task"
      }
    >
      <Formik
        initialValues={initialValues}
        validationSchema={taskSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ errors, touched, isSubmitting, handleChange, handleBlur, values }) => (
          <Form className="space-y-4">
            <Input
              label="Title"
              name="title"
              type="text"
              placeholder="Enter task title"
              value={values.title}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.title && errors.title ? errors.title : undefined}
            />

            <TextArea
              label="Description"
              name="description"
              placeholder="Describe your task (optional)"
              value={values.description}
              onChange={handleChange}
              onBlur={handleBlur}
              error={
                touched.description && errors.description
                  ? errors.description
                  : undefined
              }
            />

            <Select
              label="Status"
              name="status"
              options={TASK_STATUS_OPTIONS.map((opt) => ({
                value: opt.value,
                label: opt.label,
              }))}
              value={values.status}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.status && errors.status ? errors.status : undefined}
            />

            <Input
              label="Due Date"
              name="dueDate"
              type="date"
              value={values.dueDate}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.dueDate && errors.dueDate ? errors.dueDate : undefined}
            />

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={onClose}
              >
                Cancel
              </Button>
              <Button type="submit" className="flex-1" isLoading={isSubmitting}>
                {isEditing ? "Update Task" : "Create Task"}
              </Button>
            </div>
          </Form>
        )}
      </Formik>
    </Modal>
  );
};

export default TaskForm;
